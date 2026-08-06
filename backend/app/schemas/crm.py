from datetime import datetime
from pydantic import BaseModel
from app.models.company import CompanyStatus
from app.models.contact import ContactStatus


class CompanyCreate(BaseModel):
    name: str
    website: str | None = None
    notes: str | None = None
    logo_color: str = "#111318"


class CompanyUpdate(BaseModel):
    name: str | None = None
    status: CompanyStatus | None = None
    website: str | None = None
    notes: str | None = None
    logo_color: str | None = None


class CompanyRead(BaseModel):
    id: int
    name: str
    status: CompanyStatus
    logo_color: str
    website: str | None
    notes: str | None
    created_at: datetime
    contacts_count: int = 0
    active_project_stage: str | None = None


class ContactCreate(BaseModel):
    company_id: int
    first_name: str
    last_name: str = ""
    email: str
    phone: str | None = None
    grant_portal_access: bool = False
    portal_password: str | None = None  # requerido si grant_portal_access=True


class ContactUpdate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    email: str | None = None
    phone: str | None = None
    status: ContactStatus | None = None


class ContactRead(BaseModel):
    id: int
    company_id: int
    company_name: str
    first_name: str
    last_name: str
    email: str
    phone: str | None
    status: ContactStatus
    has_portal_access: bool
    created_at: datetime
