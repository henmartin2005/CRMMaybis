from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    # --- General ---
    APP_NAME: str = "MaybiswebDesigns CRM"
    ENV: str = "local"

    # --- Base de datos ---
    # Por defecto usa SQLite para poder arrancar sin Docker/Postgres instalado.
    # Para producción/local "serio" recomendado: postgresql://user:pass@localhost:5432/maybisweb
    DATABASE_URL: str = "sqlite:///./maybisweb.db"

    # --- Seguridad / JWT ---
    SECRET_KEY: str = "change-this-secret-in-your-.env-file"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24h, cómodo para desarrollo local

    # --- Archivos subidos ---
    UPLOADS_DIR: Path = Path(__file__).resolve().parent.parent.parent / "uploads"

    # --- CORS (frontend Vite) ---
    FRONTEND_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    class Config:
        env_file = ".env"


settings = Settings()
settings.UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
