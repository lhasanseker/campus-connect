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
    return [student_card(u, m, _rec_matches(m)) for _, u, m in out[:limit]]


def _rec_matches(m: dict) -> list[dict]:
    """Kartta gösterilecek, mevcut kullanıcıyla gerçekten eşleşen alanlar (renk için tür bilgisiyle)."""
    out, seen = [], set()
    for typ, vals in (("complementary", m["complementary"]), ("interest", m["common"]["interests"]),
                      ("technology", m["common"]["technologies"]), ("skill", m["common"]["skills"]),
                      ("learning", m["common"]["learning"]), ("hobby", m["common"]["hobbies"])):
        for v in vals:
            if norm(v) not in seen:
                seen.add(norm(v))
                out.append({"type": typ, "value": v})
    return out[:6]


SEARCH_FIELDS = (("interests", "interest"), ("technologies", "technology"), ("skills", "skill"),
                 ("abilities", "ability"), ("hobbies", "hobby"), ("learning", "learning"))


def _search_matches(u: User, nq: str, tokens: list[str]) -> list[dict]:
    """Aranan ifadeyle eşleşen profil bilgileri (eşleşmeyenler karta eklenmez)."""
    d = profile_dict(u, -1)
    hit = lambda x: bool(x) and (nq in norm(x) or all(t in norm(x) for t in tokens))  # noqa: E731
    out, seen = [], set()

    def add(typ, v):
        if norm(v) not in seen:
            seen.add(norm(v))
            out.append({"type": typ, "value": v})
    for f, typ in SEARCH_FIELDS:
        for v in d[f]:
            if hit(v):
                add(typ, v)
    for p in d["projects"]:
        for v in p["technologies"]:
            if hit(v):
                add("technology", v)
        for v in p["required_skills"]:
            if hit(v):
                add("skill", v)
        if hit(p["title"]) or hit(p["description"]):
            add("project", p["title"])
    for f in ("department", "faculty"):
        if hit(d[f]):
            add("academic", d[f])
    return out[:6]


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
    return [student_card(u, None, _search_matches(u, nq, tokens)) for u in res]
