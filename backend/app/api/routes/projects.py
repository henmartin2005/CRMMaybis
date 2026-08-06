from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.core.database import get_session
from app.api.deps import require_staff, get_current_user, resolve_company_scope
from app.models.company import Company
from app.models.project import Project
from app.models.user import User
from app.schemas.work import ProjectCreate, ProjectUpdate, ProjectRead

router = APIRouter(prefix="/api/projects", tags=["projects"])


def _to_read(session: Session, project: Project) -> ProjectRead:
    company = session.get(Company, project.company_id)
    return ProjectRead(
        id=project.id,
        company_id=project.company_id,
        company_name=company.name if company else "—",
        name=project.name,
        description=project.description,
        stage=project.stage,
        progress_percent=project.progress_percent,
        due_date=project.due_date,
        created_at=project.created_at,
        updated_at=project.updated_at,
    )


@router.get("", response_model=list[ProjectRead])
def list_projects(
    company_id: int | None = None,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    scoped_company_id = resolve_company_scope(current_user, company_id)
    projects = session.exec(
        select(Project).where(Project.company_id == scoped_company_id).order_by(Project.created_at.desc())
    ).all()
    return [_to_read(session, p) for p in projects]


@router.post("", response_model=ProjectRead)
def create_project(payload: ProjectCreate, session: Session = Depends(get_session), _=Depends(require_staff)):
    company = session.get(Company, payload.company_id)
    if not company:
        raise HTTPException(status_code=404, detail="La empresa indicada no existe.")
    project = Project(**payload.model_dump())
    session.add(project)
    session.commit()
    session.refresh(project)
    return _to_read(session, project)


@router.patch("/{project_id}", response_model=ProjectRead)
def update_project(project_id: int, payload: ProjectUpdate, session: Session = Depends(get_session), _=Depends(require_staff)):
    project = session.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(project, field, value)
    project.updated_at = datetime.now(timezone.utc)
    session.add(project)
    session.commit()
    session.refresh(project)
    return _to_read(session, project)


@router.delete("/{project_id}")
def delete_project(project_id: int, session: Session = Depends(get_session), _=Depends(require_staff)):
    project = session.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado.")
    session.delete(project)
    session.commit()
    return {"ok": True}
