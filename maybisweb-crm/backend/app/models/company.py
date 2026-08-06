from enum import Enum
from datetime import datetime, timezone
from typing import Optional
from sqlmodel import SQLModel, Field


class CompanyStatus(str, Enum):
    active = "active"
    inactive = "inactive"


class Company(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(index=True)
    status: CompanyStatus = Field(default=CompanyStatus.active)
    logo_color: str = Field(default="#111318")  # color de avatar/iniciales, sin usar assets de terceros
    website: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
