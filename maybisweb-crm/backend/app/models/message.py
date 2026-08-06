from datetime import datetime, timezone
from typing import Optional
from sqlmodel import SQLModel, Field


class MessageChannel(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    company_id: int = Field(foreign_key="company.id", unique=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Message(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    channel_id: int = Field(foreign_key="messagechannel.id")

    sender_user_id: Optional[int] = Field(default=None, foreign_key="user.id")
    sender_name: str
    sender_role: str  # "staff" | "client"

    body: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
