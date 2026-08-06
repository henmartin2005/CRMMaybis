from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.core.database import get_session
from app.api.deps import require_staff, require_client, resolve_company_scope
from app.models.company import Company
from app.models.contact import Contact
from app.models.project import Project
from app.models.task import Task, TaskColumn
from app.models.invoice import Invoice
from app.models.portal_customization import PortalCustomization
from app.models.user import User
from app.schemas.portal import PortalCustomizationRead, PortalCustomizationUpdate, PortalHomeResponse
from app.schemas.work import ProjectRead

router = APIRouter(prefix="/api/portal", tags=["portal"])


def _get_or_create_customization(session: Session, company_id: int) -> PortalCustomization:
    custom = session.exec(
        select(PortalCustomization).where(PortalCustomization.company_id == company_id)
    ).first()
    if not custom:
        custom = PortalCustomization(company_id=company_id)
        session.add(custom)
        session.commit()
        session.refresh(custom)
    return custom


@router.get("/customization", response_model=PortalCustomizationRead)
def get_customization(company_id: int, session: Session = Depends(get_session), _=Depends(require_staff)):
    custom = _get_or_create_customization(session, company_id)
    return custom


@router.patch("/customization", response_model=PortalCustomizationRead)
def update_customization(
    company_id: int,
    payload: PortalCustomizationUpdate,
    session: Session = Depends(get_session),
    _=Depends(require_staff),
):
    custom = _get_or_create_customization(session, company_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(custom, field, value)
    custom.updated_at = datetime.now(timezone.utc)
    session.add(custom)
    session.commit()
    session.refresh(custom)
    return custom


@router.get("/home", response_model=PortalHomeResponse)
def portal_home(session: Session = Depends(get_session), current_user: User = Depends(require_client)):
    company_id = resolve_company_scope(current_user, None)
    company = session.get(Company, company_id)
    if not company:
        raise HTTPException(status_code=404, detail="Empresa no encontrada.")

    contact = session.exec(select(Contact).where(Contact.user_id == current_user.id)).first()
    custom = _get_or_create_customization(session, company_id)

    projects = session.exec(select(Project).where(Project.company_id == company_id)).all()
    project_reads = [
        ProjectRead(
            id=p.id, company_id=p.company_id, company_name=company.name, name=p.name,
            description=p.description, stage=p.stage, progress_percent=p.progress_percent,
            due_date=p.due_date, created_at=p.created_at, updated_at=p.updated_at,
        )
        for p in projects
    ]

    open_tasks = session.exec(
        select(Task).where(
            Task.company_id == company_id,
            Task.visible_to_client == True,  # noqa: E712
            Task.column != TaskColumn.done,
        )
    ).all()
    completed_tasks = session.exec(
        select(Task).where(
            Task.company_id == company_id,
            Task.visible_to_client == True,  # noqa: E712
            Task.column == TaskColumn.done,
        )
    ).all()

    latest_invoice = session.exec(
        select(Invoice).where(Invoice.company_id == company_id).order_by(Invoice.issue_date.desc())
    ).first()

    return PortalHomeResponse(
        company_name=company.name,
        contact_first_name=contact.first_name if contact else current_user.full_name.split(" ")[0],
        customization=custom,
        projects=project_reads,
        open_tasks_count=len(open_tasks),
        completed_tasks_count=len(completed_tasks),
        latest_invoice_status=latest_invoice.status if latest_invoice else None,
    )
