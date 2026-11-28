from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Project, ProjectSkill, ProjectTechnology, User
from ..schemas import ProjectIn, ProjectPatch
from ..security import get_current_user
from ..services.serializers import project_dict

router = APIRouter(prefix="/projects", tags=["projects"])


def _apply(p: Project, data: dict):
    for f in ("title", "description", "status", "url", "looking_for_teammates"):
        if f in data and (data[f] is not None or f == "url"):
            setattr(p, f, data[f].strip() if isinstance(data[f], str) else data[f])
    if p.status == "idea":
        p.url = None  # Fikir aşamasındaki projede bağlantı tutulmaz (Ek B-9)
    if data.get("technologies") is not None:
        p.technologies[:] = [ProjectTechnology(value=v) for v in data["technologies"]]
    if data.get("required_skills") is not None:
        p.required_skills[:] = [ProjectSkill(value=v) for v in data["required_skills"]]


def _own(pid: int, user: User, db: Session) -> Project:
    p = db.get(Project, pid)
    if not p:
        raise HTTPException(404, "Proje bulunamadı")
    if p.user_id != user.id:
        raise HTTPException(403, "Yalnızca kendi projelerinizi düzenleyebilirsiniz")
    return p


@router.get("/me")
def my_projects(user: User = Depends(get_current_user)):
    return [project_dict(p) for p in user.projects]


@router.post("", status_code=201)
def create(body: ProjectIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    p = Project(user_id=user.id)
    _apply(p, body.model_dump())
    db.add(p)
    db.commit()
    db.refresh(user)
    return project_dict(p)


@router.put("/{pid}")
def update(pid: int, body: ProjectPatch, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    p = _own(pid, user, db)
    _apply(p, body.model_dump(exclude_unset=True))
    db.commit()
    return project_dict(p)


@router.delete("/{pid}", status_code=204)
def delete(pid: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    p = _own(pid, user, db)
    db.delete(p)
    db.commit()
    return Response(status_code=204)
