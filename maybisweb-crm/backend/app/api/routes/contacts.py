from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.core.database import get_session
from app.api.deps import require_staff
from app.core.security import hash_password
from app.models.company import Company
from app.models.contact import Contact
from app.models.user import User, UserRole
from app.schemas.crm import ContactCreate, ContactUpdate, ContactRead

router = APIRouter(prefix="/api/contacts", tags=["contacts"])


def _to_read(session: Session, contact: Contact) -> ContactRead:
    company = session.get(Company, contact.company_id)
    return ContactRead(
        id=contact.id,
        company_id=contact.company_id,
        company_name=company.name if company else "—",
        first_name=contact.first_name,
        last_name=contact.last_name,
        email=contact.email,
        phone=contact.phone,
        status=contact.status,
        has_portal_access=contact.user_id is not None,
        created_at=contact.created_at,
    )


@router.get("", response_model=list[ContactRead])
def list_contacts(company_id: int | None = None, session: Session = Depends(get_session), _=Depends(require_staff)):
    query = select(Contact).order_by(Contact.created_at.desc())
    if company_id:
        query = query.where(Contact.company_id == company_id)
    contacts = session.exec(query).all()
    return [_to_read(session, c) for c in contacts]


@router.post("", response_model=ContactRead)
def create_contact(payload: ContactCreate, session: Session = Depends(get_session), _=Depends(require_staff)):
    company = session.get(Company, payload.company_id)
    if not company:
        raise HTTPException(status_code=404, detail="La empresa indicada no existe.")

    contact = Contact(
        company_id=payload.company_id,
        first_name=payload.first_name,
        last_name=payload.last_name,
        email=payload.email,
        phone=payload.phone,
    )

    if payload.grant_portal_access:
        if not payload.portal_password:
            raise HTTPException(status_code=400, detail="Se necesita una contraseña para dar acceso al portal.")
        existing = session.exec(select(User).where(User.email == payload.email)).first()
        if existing:
            raise HTTPException(status_code=400, detail="Ya existe un usuario con ese email.")
        user = User(
            email=payload.email,
            hashed_password=hash_password(payload.portal_password),
            full_name=f"{payload.first_name} {payload.last_name}".strip(),
            role=UserRole.client,
            company_id=payload.company_id,
        )
        session.add(user)
        session.commit()
        session.refresh(user)
        contact.user_id = user.id

    session.add(contact)
    session.commit()
    session.refresh(contact)
    return _to_read(session, contact)


@router.patch("/{contact_id}", response_model=ContactRead)
def update_contact(contact_id: int, payload: ContactUpdate, session: Session = Depends(get_session), _=Depends(require_staff)):
    contact = session.get(Contact, contact_id)
    if not contact:
        raise HTTPException(status_code=404, detail="Contacto no encontrado.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(contact, field, value)
    session.add(contact)
    session.commit()
    session.refresh(contact)
    return _to_read(session, contact)


@router.delete("/{contact_id}")
def delete_contact(contact_id: int, session: Session = Depends(get_session), _=Depends(require_staff)):
    contact = session.get(Contact, contact_id)
    if not contact:
        raise HTTPException(status_code=404, detail="Contacto no encontrado.")
    session.delete(contact)
    session.commit()
    return {"ok": True}
