from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select, func

from app.core.database import get_session
from app.api.deps import require_staff
from app.models.company import Company
from app.models.contact import Contact
from app.models.project import Project
from app.schemas.crm import CompanyCreate, CompanyUpdate, CompanyRead

router = APIRouter(prefix="/api/companies", tags=["companies"])


def _to_read(session: Session, company: Company) -> CompanyRead:
    contacts_count = session.exec(
        select(func.count()).select_from(Contact).where(Contact.company_id == company.id)
    ).one()
    last_project = session.exec(
        select(Project).where(Project.company_id == company.id).order_by(Project.updated_at.desc())
    ).first()
    return CompanyRead(
        id=company.id,
        name=company.name,
        status=company.status,
        logo_color=company.logo_color,
        website=company.website,
        notes=company.notes,
        created_at=company.created_at,
        contacts_count=contacts_count,
        active_project_stage=last_project.stage if last_project else None,
    )


@router.get("", response_model=list[CompanyRead])
def list_companies(session: Session = Depends(get_session), _=Depends(require_staff)):
    companies = session.exec(select(Company).order_by(Company.created_at.desc())).all()
    return [_to_read(session, c) for c in companies]


@router.post("", response_model=CompanyRead)
def create_company(payload: CompanyCreate, session: Session = Depends(get_session), _=Depends(require_staff)):
    company = Company(**payload.model_dump())
    session.add(company)
    session.commit()
    session.refresh(company)
    return _to_read(session, company)


@router.get("/{company_id}", response_model=CompanyRead)
def get_company(company_id: int, session: Session = Depends(get_session), _=Depends(require_staff)):
    company = session.get(Company, company_id)
    if not company:
        raise HTTPException(status_code=404, detail="Empresa no encontrada.")
    return _to_read(session, company)


@router.patch("/{company_id}", response_model=CompanyRead)
def update_company(company_id: int, payload: CompanyUpdate, session: Session = Depends(get_session), _=Depends(require_staff)):
    company = session.get(Company, company_id)
    if not company:
        raise HTTPException(status_code=404, detail="Empresa no encontrada.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(company, field, value)
    session.add(company)
    session.commit()
    session.refresh(company)
    return _to_read(session, company)


@router.delete("/{company_id}")
def delete_company(company_id: int, session: Session = Depends(get_session), _=Depends(require_staff)):
    company = session.get(Company, company_id)
    if not company:
        raise HTTPException(status_code=404, detail="Empresa no encontrada.")
    session.delete(company)
    session.commit()
    return {"ok": True}
