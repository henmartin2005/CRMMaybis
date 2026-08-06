from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.core.database import get_session
from app.api.deps import require_staff, get_current_user, resolve_company_scope
from app.models.task import Task
from app.models.user import User, UserRole
from app.schemas.work import TaskCreate, TaskUpdate, TaskRead

router = APIRouter(prefix="/api/tasks", tags=["tasks"])


def _to_read(session: Session, task: Task) -> TaskRead:
    assignee_name = None
    if task.assignee_id:
        assignee = session.get(User, task.assignee_id)
        assignee_name = assignee.full_name if assignee else None
    return TaskRead(
        id=task.id,
        project_id=task.project_id,
        company_id=task.company_id,
        title=task.title,
        description=task.description,
        column=task.column,
        position=task.position,
        assignee_id=task.assignee_id,
        assignee_name=assignee_name,
        visible_to_client=task.visible_to_client,
        due_date=task.due_date,
        created_at=task.created_at,
    )


@router.get("", response_model=list[TaskRead])
def list_tasks(
    company_id: int | None = None,
    project_id: int | None = None,
    assignee_id: int | None = None,
    unassigned: bool = False,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    query = select(Task)

    if current_user.role == UserRole.client:
        scoped_company_id = resolve_company_scope(current_user, company_id)
        query = query.where(Task.company_id == scoped_company_id, Task.visible_to_client == True)  # noqa: E712
    else:
        if company_id:
            query = query.where(Task.company_id == company_id)
        if assignee_id:
            query = query.where(Task.assignee_id == assignee_id)
        if unassigned:
            query = query.where(Task.assignee_id.is_(None))

    if project_id:
        query = query.where(Task.project_id == project_id)

    query = query.order_by(Task.column, Task.position)
    tasks = session.exec(query).all()
    return [_to_read(session, t) for t in tasks]


@router.post("", response_model=TaskRead)
def create_task(payload: TaskCreate, session: Session = Depends(get_session), _=Depends(require_staff)):
    from app.models.project import Project
    project = session.get(Project, payload.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado.")

    # calcular posición al final de la columna
    last_position = session.exec(
        select(Task).where(Task.project_id == payload.project_id, Task.column == payload.column)
        .order_by(Task.position.desc())
    ).first()
    next_position = (last_position.position + 1) if last_position else 0

    task = Task(**payload.model_dump(), company_id=project.company_id, position=next_position)
    session.add(task)
    session.commit()
    session.refresh(task)
    return _to_read(session, task)


@router.patch("/{task_id}", response_model=TaskRead)
def update_task(task_id: int, payload: TaskUpdate, session: Session = Depends(get_session), _=Depends(require_staff)):
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Tarea no encontrada.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(task, field, value)
    task.updated_at = datetime.now(timezone.utc)
    session.add(task)
    session.commit()
    session.refresh(task)
    return _to_read(session, task)


@router.delete("/{task_id}")
def delete_task(task_id: int, session: Session = Depends(get_session), _=Depends(require_staff)):
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Tarea no encontrada.")
    session.delete(task)
    session.commit()
    return {"ok": True}
