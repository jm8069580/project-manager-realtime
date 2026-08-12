from datetime import datetime

from pydantic import BaseModel

from app.schemas.status import StatusOut


class TaskCreate(BaseModel):
    title: str
    description: str | None = None
    priority: str = "medium"
    deadline: datetime | None = None
    status_id: int | None = None


class TaskUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    priority: str | None = None
    deadline: datetime | None = None
    status_id: int | None = None


class TaskOut(BaseModel):
    id: int
    title: str
    description: str | None
    priority: str
    deadline: datetime | None
    project_id: int
    status_id: int | None
    status: StatusOut | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
