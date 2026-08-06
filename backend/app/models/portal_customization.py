from datetime import datetime, timezone
from typing import Optional
from sqlmodel import SQLModel, Field


class PortalCustomization(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    company_id: int = Field(foreign_key="company.id", unique=True)

    welcome_title: str = "Bienvenido, {{contact.firstName}}"
    welcome_body: str = (
        "Este es tu portal de cliente con MaybiswebDesigns. "
        "Aquí puedes ver el estado de tu proyecto, subir archivos y hablar con nuestro equipo."
    )
    banner_color: str = "#111318"
    background_color: str = "#F7F8FA"

    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
