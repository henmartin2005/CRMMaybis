from enum import Enum
from datetime import datetime, timezone
from typing import Optional
from sqlmodel import SQLModel, Field


class ProjectStage(str, Enum):
    discovery = "discovery"       # Descubrimiento / brief
    design = "design"             # Diseño (wireframes, UI)
    development = "development"   # Desarrollo
    review = "review"             # Revisión con el cliente
    launch = "launch"             # Lanzamiento
    completed = "completed"       # Finalizado
    on_hold = "on_hold"           # En pausa


class Project(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    company_id: int = Field(foreign_key="company.id")
    name: str
    description: Optional[str] = None
    stage: ProjectStage = Field(default=ProjectStage.discovery)
    progress_percent: int = Field(default=0)  # 0-100, mostrado en el portal del cliente
    start_date: Optional[datetime] = None
    due_date: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
