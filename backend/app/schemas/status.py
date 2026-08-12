from pydantic import BaseModel


class StatusCreate(BaseModel):
    name: str
    color: str = "#6366f1"
    order: int = 0


class StatusUpdate(BaseModel):
    name: str | None = None
    color: str | None = None
    order: int | None = None


class StatusOut(BaseModel):
    id: int
    name: str
    color: str
    order: int
    project_id: int

    model_config = {"from_attributes": True}
