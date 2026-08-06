from datetime import datetime
from pydantic import BaseModel, ConfigDict
from app.schemas.work import ProjectRead


class PortalCustomizationUpdate(BaseModel):
    welcome_title: str | None = None
    welcome_body: str | None = None
    banner_color: str | None = None
    background_color: str | None = None


class PortalCustomizationRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    company_id: int
    welcome_title: str
    welcome_body: str
    banner_color: str
    background_color: str
    updated_at: datetime


class PortalHomeResponse(BaseModel):
    """Payload combinado que ve el cliente en su página Home del portal."""
    company_name: str
    contact_first_name: str
    customization: PortalCustomizationRead
    projects: list[ProjectRead]
    open_tasks_count: int
    completed_tasks_count: int
    latest_invoice_status: str | None = None
