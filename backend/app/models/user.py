from enum import Enum
from datetime import datetime, timezone
from typing import Optional
from sqlmodel import SQLModel, Field


class UserRole(str, Enum):
    staff = "staff"      # equipo interno de MaybiswebDesigns
    client = "client"     # usuario del portal (asociado a un Contact/Company)


class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(index=True, unique=True)
    hashed_password: str
    full_name: str
    role: UserRole = Field(default=UserRole.client)
    avatar_url: Optional[str] = None
    is_active: bool = Field(default=True)

    # Si role == client, a qué empresa cliente pertenece
    company_id: Optional[int] = Field(default=None, foreign_key="company.id")

    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
