from datetime import datetime, timezone
from typing import Optional
from sqlmodel import SQLModel, Field


class FileAsset(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    company_id: int = Field(foreign_key="company.id")
    project_id: Optional[int] = Field(default=None, foreign_key="project.id")

    original_filename: str
    stored_filename: str  # nombre único en disco (uploads/)
    content_type: str
    size_bytes: int

    uploaded_by_user_id: Optional[int] = Field(default=None, foreign_key="user.id")
    uploaded_by_name: str  # nombre a mostrar, aunque el user se borre después
    uploaded_by_role: str  # "staff" | "client" — para mostrar quién subió qué en la UI

    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
