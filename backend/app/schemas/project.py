from datetime import datetime

from pydantic import BaseModel

from app.schemas.status import StatusOut
from app.schemas.task import TaskOut


class ProjectCreate(BaseModel):
    name: str
    description: str | None = None


class ProjectUpdate(BaseModel):
    name: str | None = None
    description: str | None = None


class ProjectOut(BaseModel):
    id: int
    name: str
    description: str | None
    owner_id: int
    created_at: datetime
    updated_at: datetime
    statuses: list[StatusOut] = []

    model_config = {"from_attributes": True}


class ProjectDetail(ProjectOut):
    tasks: list[TaskOut] = []
