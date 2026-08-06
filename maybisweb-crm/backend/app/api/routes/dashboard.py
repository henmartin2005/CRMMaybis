from fastapi import APIRouter, Depends
from sqlmodel import Session, select, func
from pydantic import BaseModel

from app.core.database import get_session
from app.api.deps import require_staff
from app.models.company import Company, CompanyStatus
from app.models.contact import Contact
from app.models.task import Task, TaskColumn
from app.models.invoice import Invoice, InvoiceStatus

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


class DashboardSummary(BaseModel):
    active_companies: int
    total_contacts: int
    open_tasks: int
    unpaid_invoices: int


@router.get("", response_model=DashboardSummary)
def dashboard_summary(session: Session = Depends(get_session), _=Depends(require_staff)):
    active_companies = session.exec(
        select(func.count()).select_from(Company).where(Company.status == CompanyStatus.active)
    ).one()
    total_contacts = session.exec(select(func.count()).select_from(Contact)).one()
    open_tasks = session.exec(
        select(func.count()).select_from(Task).where(Task.column != TaskColumn.done)
    ).one()
    unpaid_invoices = session.exec(
        select(func.count()).select_from(Invoice).where(Invoice.status.in_([InvoiceStatus.sent, InvoiceStatus.overdue]))
    ).one()
    return DashboardSummary(
        active_companies=active_companies,
        total_contacts=total_contacts,
        open_tasks=open_tasks,
        unpaid_invoices=unpaid_invoices,
    )
