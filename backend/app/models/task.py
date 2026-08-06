from enum import Enum
from datetime import datetime, timezone
from typing import Optional
from sqlmodel import SQLModel, Field


class TaskColumn(str, Enum):
    todo = "todo"
    in_progress = "in_progress"
    done = "done"


class Task(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    project_id: int = Field(foreign_key="project.id")
    company_id: int = Field(foreign_key="company.id")  # denormalizado para filtrar rápido por cliente
    title: str
    description: Optional[str] = None
    column: TaskColumn = Field(default=TaskColumn.todo)
    position: int = Field(default=0)  # orden dentro de la columna
    assignee_id: Optional[int] = Field(default=None, foreign_key="user.id")

    # Visibilidad: si es True, el cliente lo ve en su portal (estado del proyecto)
    visible_to_client: bool = Field(default=True)

    due_date: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
