from enum import Enum
from datetime import datetime, timezone
from typing import Optional
from sqlmodel import SQLModel, Field


class ContactStatus(str, Enum):
    active = "active"
    inactive = "inactive"


class Contact(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    company_id: int = Field(foreign_key="company.id")
    first_name: str
    last_name: str = ""
    email: str = Field(index=True)
    phone: Optional[str] = None
    status: ContactStatus = Field(default=ContactStatus.active)

    # Si este contacto tiene acceso al portal, apunta a su User
    user_id: Optional[int] = Field(default=None, foreign_key="user.id")

    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
