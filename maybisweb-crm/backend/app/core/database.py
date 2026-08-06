from sqlmodel import SQLModel, Session, create_engine
from app.core.config import settings

connect_args = {}
if settings.DATABASE_URL.startswith("sqlite"):
    # Necesario para permitir uso en distintos hilos con SQLite
    connect_args = {"check_same_thread": False}

engine = create_engine(settings.DATABASE_URL, echo=False, connect_args=connect_args)


def init_db() -> None:
    """Crea todas las tablas si no existen. Para producción real, usar Alembic."""
    # Importamos los modelos aquí para que SQLModel los registre antes de create_all
    from app.models import (  # noqa: F401
        user, company, contact, project, task, file_asset,
        message, invoice, portal_customization,
    )
    SQLModel.metadata.create_all(engine)


def get_session():
    with Session(engine) as session:
        yield session
