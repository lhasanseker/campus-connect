from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..ai import announcement_matcher as am
from ..ai.embedding_service import embeddings
from ..ai.profile_text import build_view
from ..db import get_db
from ..models import Announcement, AnnouncementRead, Email, SavedAnnouncement, User
from ..security import get_current_user
from ..services.serializers import announcement_dict

router = APIRouter(prefix="/announcements", tags=["announcements"])


def _state(db: Session, uid: int):
    reads = set(db.scalars(select(AnnouncementRead.announcement_id).where(AnnouncementRead.user_id == uid)))
    saved = set(db.scalars(select(SavedAnnouncement.announcement_id).where(SavedAnnouncement.user_id == uid)))
    return reads, saved


def _all(db: Session) -> list[Announcement]:
    q = select(Announcement).join(Email).order_by(Email.received_at.desc())
    return list(db.scalars(q))


def _matches(anns: list[Announcement], user: User) -> dict[int, dict]:
    v = build_view(user)
    vecs = embeddings.encode([am._ann_text(a) for a in anns]) if anns else []
    return {a.id: am.match(a, v, vecs[i]) for i, a in enumerate(anns)}


def _urgency_bonus(a: Announcement) -> float:
    if not a.deadline:
        return 0
    try:
        d = (date.fromisoformat(a.deadline) - date.today()).days
    except ValueError:
        return 0
    return 8 if 0 <= d <= 7 else (3 if 0 <= d <= 21 else 0)


@router.get("")
def list_announcements(filter: str = Query("all", pattern="^(all|personalized)$"), category: str | None = None,
                       user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    anns = [a for a in _all(db) if a.duplicate_of is None]
    if category:
        anns = [a for a in anns if a.category == category]
    m = _matches(anns, user)
    reads, saved = _state(db, user.id)
    if filter == "personalized":
        anns = [a for a in anns if m[a.id]["personalized"] and _urgency_bonus(a) >= 0 and
                not (a.deadline and a.deadline < date.today().isoformat())]
        anns.sort(key=lambda a: -(m[a.id]["score"] + _urgency_bonus(a)))
    return [announcement_dict(a, a.id in reads, a.id in saved, m[a.id]) for a in anns]


@router.get("/saved")
def list_saved(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.execute(select(Announcement, SavedAnnouncement.saved_at).join(
        SavedAnnouncement, SavedAnnouncement.announcement_id == Announcement.id).where(
        SavedAnnouncement.user_id == user.id).order_by(SavedAnnouncement.saved_at.desc())).all()
    anns = [r[0] for r in rows]
    m = _matches(anns, user)
    reads, _ = _state(db, user.id)
    return [announcement_dict(a, a.id in reads, True, m[a.id]) for a in anns]


def _get(aid: int, db: Session) -> Announcement:
    a = db.get(Announcement, aid)
    if not a:
        raise HTTPException(404, "Duyuru bulunamadı")
    return a


@router.get("/{aid}")
def detail(aid: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    a = _get(aid, db)
    reads, saved = _state(db, user.id)
    return announcement_dict(a, a.id in reads, a.id in saved, am.match(a, build_view(user)), detail=True)


@router.post("/{aid}/save", status_code=204)
def save(aid: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _get(aid, db)
    if not db.get(SavedAnnouncement, (user.id, aid)):
        db.add(SavedAnnouncement(user_id=user.id, announcement_id=aid))
        db.commit()
    return Response(status_code=204)


@router.delete("/{aid}/save", status_code=204)
def unsave(aid: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    row = db.get(SavedAnnouncement, (user.id, aid))
    if row:
        db.delete(row)
        db.commit()
    return Response(status_code=204)


@router.post("/{aid}/read", status_code=204)
def read(aid: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _get(aid, db)
    if not db.get(AnnouncementRead, (user.id, aid)):
        db.add(AnnouncementRead(user_id=user.id, announcement_id=aid))
        db.commit()
    return Response(status_code=204)
