from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.database import get_db
from app.models.project import Project
from app.models.status import Status
from app.models.user import User
from app.schemas.status import StatusCreate, StatusOut, StatusUpdate
from app.services.websocket_manager import manager

router = APIRouter(prefix="/projects/{project_id}/statuses", tags=["statuses"])


def _get_project(project_id: int, user: User, db: Session) -> Project:
    project = db.query(Project).filter(
        Project.id == project_id, Project.owner_id == user.id
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.get("/", response_model=list[StatusOut])
def list_statuses(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _get_project(project_id, current_user, db)
    return db.query(Status).filter(Status.project_id == project_id).order_by(Status.order).all()


@router.post("/", response_model=StatusOut, status_code=status.HTTP_201_CREATED)
async def create_status(
    project_id: int,
    payload: StatusCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _get_project(project_id, current_user, db)
    s = Status(**payload.model_dump(), project_id=project_id)
    db.add(s)
    db.commit()
    db.refresh(s)
    await manager.broadcast(project_id, "status_created", StatusOut.model_validate(s).model_dump())
    return s


@router.put("/{status_id}", response_model=StatusOut)
async def update_status(
    project_id: int,
    status_id: int,
    payload: StatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _get_project(project_id, current_user, db)
    s = db.query(Status).filter(Status.id == status_id, Status.project_id == project_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Status not found")

    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(s, field, value)

    db.commit()
    db.refresh(s)
    await manager.broadcast(project_id, "status_updated", StatusOut.model_validate(s).model_dump())
    return s


@router.delete("/{status_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_status(
    project_id: int,
    status_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _get_project(project_id, current_user, db)
    s = db.query(Status).filter(Status.id == status_id, Status.project_id == project_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Status not found")

    db.delete(s)
    db.commit()
    await manager.broadcast(project_id, "status_deleted", {"id": status_id})
