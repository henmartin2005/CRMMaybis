from datetime import datetime
from pydantic import BaseModel
from app.models.project import ProjectStage
from app.models.task import TaskColumn


class ProjectCreate(BaseModel):
    company_id: int
    name: str
    description: str | None = None
    stage: ProjectStage = ProjectStage.discovery
    progress_percent: int = 0
    due_date: datetime | None = None


class ProjectUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    stage: ProjectStage | None = None
    progress_percent: int | None = None
    due_date: datetime | None = None


class ProjectRead(BaseModel):
    id: int
    company_id: int
    company_name: str
    name: str
    description: str | None
    stage: ProjectStage
    progress_percent: int
    due_date: datetime | None
    created_at: datetime
    updated_at: datetime


class TaskCreate(BaseModel):
    project_id: int
    title: str
    description: str | None = None
    column: TaskColumn = TaskColumn.todo
    assignee_id: int | None = None
    visible_to_client: bool = True
    due_date: datetime | None = None


class TaskUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    column: TaskColumn | None = None
    position: int | None = None
    assignee_id: int | None = None
    visible_to_client: bool | None = None
    due_date: datetime | None = None


class TaskRead(BaseModel):
    id: int
    project_id: int
    company_id: int
    title: str
    description: str | None
    column: TaskColumn
    position: int
    assignee_id: int | None
    assignee_name: str | None = None
    visible_to_client: bool
    due_date: datetime | None
    created_at: datetime
