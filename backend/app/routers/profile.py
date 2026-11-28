from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..ai.profile_text import TAG_FIELDS
from ..db import get_db
from ..models import Profile, ProfileTag, User
from ..schemas import ProfileIn
from ..security import get_current_user
from ..services.serializers import profile_dict

router = APIRouter(tags=["profile"])


@router.get("/profile/me")
def get_me(user: User = Depends(get_current_user)):
    return profile_dict(user, user.id)


@router.put("/profile/me")
def update_me(body: ProfileIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    data = body.model_dump(exclude_unset=True)
    if user.profile is None:
        user.profile = Profile()
    for f in ("first_name", "last_name"):
        if data.get(f):
            setattr(user, f, data[f].strip())
    for f in ("faculty", "department", "grade", "about", "career_goals", "linkedin_url",
              "contact_visible", "profile_visible"):
        if f in data:
            val = data[f]
            if isinstance(val, str):
                val = val.strip() or None
            if f in ("contact_visible", "profile_visible") and val is None:
                continue
            setattr(user.profile, f, val)
    for f, ttype in TAG_FIELDS.items():
        if f in data and data[f] is not None:
            user.tags[:] = [t for t in user.tags if t.tag_type != ttype]
            user.tags.extend(ProfileTag(tag_type=ttype, value=v) for v in data[f])
    db.commit()
    db.refresh(user)
    return profile_dict(user, user.id)


@router.get("/profiles/{uid}")
def get_profile(uid: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    u = db.get(User, uid)
    if not u or (u.id != user.id and u.profile and not u.profile.profile_visible):
        raise HTTPException(404, "Profil bulunamadı")
    return profile_dict(u, user.id)
