from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select, func

from app.core.database import get_session
from app.api.deps import require_staff, get_current_user, resolve_company_scope
from app.models.company import Company
from app.models.invoice import Invoice
from app.models.user import User
from app.schemas.billing import InvoiceCreate, InvoiceUpdate, InvoiceRead

router = APIRouter(prefix="/api/invoices", tags=["invoices"])


def _to_read(session: Session, invoice: Invoice) -> InvoiceRead:
    company = session.get(Company, invoice.company_id)
    return InvoiceRead(
        id=invoice.id,
        company_id=invoice.company_id,
        company_name=company.name if company else "—",
        number=invoice.number,
        status=invoice.status,
        items=invoice.items,
        memo=invoice.memo,
        issue_date=invoice.issue_date,
        due_date=invoice.due_date,
        total=invoice.total,
    )


def _next_invoice_number(session: Session) -> str:
    count = session.exec(select(func.count()).select_from(Invoice)).one()
    return f"INV-{count + 1:04d}"


@router.get("", response_model=list[InvoiceRead])
def list_invoices(
    company_id: int | None = None,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    scoped_company_id = resolve_company_scope(current_user, company_id)
    invoices = session.exec(
        select(Invoice).where(Invoice.company_id == scoped_company_id).order_by(Invoice.issue_date.desc())
    ).all()
    return [_to_read(session, i) for i in invoices]


@router.post("", response_model=InvoiceRead)
def create_invoice(payload: InvoiceCreate, session: Session = Depends(get_session), _=Depends(require_staff)):
    company = session.get(Company, payload.company_id)
    if not company:
        raise HTTPException(status_code=404, detail="La empresa indicada no existe.")
    invoice = Invoice(
        company_id=payload.company_id,
        number=_next_invoice_number(session),
        status=payload.status,
        items=[i.model_dump() for i in payload.items],
        memo=payload.memo,
        due_date=payload.due_date,
    )
    session.add(invoice)
    session.commit()
    session.refresh(invoice)
    return _to_read(session, invoice)


@router.patch("/{invoice_id}", response_model=InvoiceRead)
def update_invoice(invoice_id: int, payload: InvoiceUpdate, session: Session = Depends(get_session), _=Depends(require_staff)):
    invoice = session.get(Invoice, invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Factura no encontrada.")
    data = payload.model_dump(exclude_unset=True)
    if "items" in data and data["items"] is not None:
        data["items"] = [i if isinstance(i, dict) else i.model_dump() for i in data["items"]]
    for field, value in data.items():
        setattr(invoice, field, value)
    session.add(invoice)
    session.commit()
    session.refresh(invoice)
    return _to_read(session, invoice)


@router.delete("/{invoice_id}")
def delete_invoice(invoice_id: int, session: Session = Depends(get_session), _=Depends(require_staff)):
    invoice = session.get(Invoice, invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Factura no encontrada.")
    session.delete(invoice)
    session.commit()
    return {"ok": True}
