from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..ai import network_matcher as nm
from ..ai.profile_text import build_view
from ..db import get_db
from ..models import User
from ..security import get_current_user
from ..services.serializers import profile_dict, student_card
from ..text_utils import norm, tr_sort_key

router = APIRouter(prefix="/network", tags=["network"])


def _others(db: Session, me: User) -> list[User]:
    return [u for u in db.scalars(select(User)) if u.id != me.id and (u.profile is None or u.profile.profile_visible)]


@router.get("/recommendations")
def recommendations(limit: int = Query(20, ge=1, le=50), user: User = Depends(get_current_user),
                    db: Session = Depends(get_db)):
    me = build_view(user)
    vm = nm.field_vectors(me)
    out = []
    for u in _others(db, user):
        ov = build_view(u)
        m = nm.match(me, ov, vm, nm.field_vectors(ov))
        out.append((m["score"], u, m))
    out.sort(key=lambda x: -x[0])
    return [student_card(u, m) for _, u, m in out[:limit]]


def _haystack(u: User) -> str:
    d = profile_dict(u, -1)
    parts = [u.first_name, u.last_name, f"{u.first_name} {u.last_name}", d["faculty"] or "", d["department"] or ""]
    for f in ("interests", "hobbies", "skills", "abilities", "technologies", "learning"):
        parts += d[f]
    for p in d["projects"]:
        parts += [p["title"], p["description"]] + p["technologies"] + p["required_skills"]
    return " | ".join(norm(x) for x in parts if x)


@router.get("/search")
def search(q: str = Query(..., max_length=80), user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    nq = norm(q)
    if len(nq) < 2:
        raise HTTPException(400, "Arama için en az 2 karakter girin")
    res = []
    tokens = nq.split(" ")
    for u in _others(db, user):
        h = _haystack(u)
        if nq in h or all(t in h for t in tokens):
            res.append(u)
    res.sort(key=lambda u: (tr_sort_key(u.first_name), tr_sort_key(u.last_name)))
    return [student_card(u, None) for u in res]
