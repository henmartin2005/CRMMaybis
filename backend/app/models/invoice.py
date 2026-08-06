from enum import Enum
from datetime import datetime, timezone
from typing import Optional
from sqlmodel import SQLModel, Field, JSON, Column


class InvoiceStatus(str, Enum):
    draft = "draft"
    sent = "sent"
    paid = "paid"
    overdue = "overdue"


class Invoice(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    company_id: int = Field(foreign_key="company.id")
    number: str  # p.ej. "INV-0001"
    status: InvoiceStatus = Field(default=InvoiceStatus.draft)

    # Lista de items: [{"description": "...", "qty": 1, "unit_price": 100.0}]
    items: list = Field(default_factory=list, sa_column=Column(JSON))

    memo: Optional[str] = None
    issue_date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    due_date: Optional[datetime] = None

    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    @property
    def total(self) -> float:
        return sum(float(i.get("qty", 0)) * float(i.get("unit_price", 0)) for i in (self.items or []))
