from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlmodel import Session, select

from app.core.database import get_session
from app.core.security import decode_access_token
from app.models.user import User, UserRole

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login", auto_error=False)


def get_current_user(
    token: Optional[str] = Depends(oauth2_scheme),
    session: Session = Depends(get_session),
) -> User:
    credentials_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="No se pudo validar la sesión. Inicia sesión de nuevo.",
    )
    if not token:
        raise credentials_error
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        raise credentials_error
    user = session.get(User, int(payload["sub"]))
    if not user or not user.is_active:
        raise credentials_error
    return user


def require_staff(user: User = Depends(get_current_user)) -> User:
    if user.role != UserRole.staff:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Solo el equipo interno puede hacer esto.")
    return user


def require_client(user: User = Depends(get_current_user)) -> User:
    if user.role != UserRole.client:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Esto es solo para el portal de cliente.")
    return user


def resolve_company_scope(user: User, requested_company_id: Optional[int]) -> int:
    """
    Si es staff: debe indicar company_id explícitamente (puede ver cualquier empresa).
    Si es client: siempre se limita a su propia empresa, sin importar qué pida.
    """
    if user.role == UserRole.staff:
        if not requested_company_id:
            raise HTTPException(status_code=400, detail="Falta company_id.")
        return requested_company_id
    if not user.company_id:
        raise HTTPException(status_code=403, detail="Este usuario no está vinculado a ninguna empresa.")
    return user.company_id
