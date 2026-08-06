from datetime import datetime
from pydantic import BaseModel
from app.models.invoice import InvoiceStatus


class InvoiceItem(BaseModel):
    description: str
    qty: float = 1
    unit_price: float = 0


class InvoiceCreate(BaseModel):
    company_id: int
    items: list[InvoiceItem] = []
    memo: str | None = None
    due_date: datetime | None = None
    status: InvoiceStatus = InvoiceStatus.draft


class InvoiceUpdate(BaseModel):
    items: list[InvoiceItem] | None = None
    memo: str | None = None
    due_date: datetime | None = None
    status: InvoiceStatus | None = None


class InvoiceRead(BaseModel):
    id: int
    company_id: int
    company_name: str
    number: str
    status: InvoiceStatus
    items: list[dict]
    memo: str | None
    issue_date: datetime
    due_date: datetime | None
    total: float
