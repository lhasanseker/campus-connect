import re

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import ALLOWED_EMAIL_DOMAIN
from ..db import get_db
from ..models import Profile, User
from ..schemas import LoginIn, RegisterIn
from ..security import create_token, hash_password, verify_password
from ..services.serializers import is_completed

router = APIRouter(prefix="/auth", tags=["auth"])
EMAIL_RE = re.compile(r"^[a-z0-9._%+\-]+@([a-z0-9\-]+\.)+[a-z]{2,}$")


def _resp(u: User) -> dict:
    return {"access_token": create_token(u.id), "token_type": "bearer",
            "user": {"id": u.id, "first_name": u.first_name, "last_name": u.last_name, "email": u.email},
            "profile_completed": is_completed(u)}


@router.post("/register", status_code=201)
def register(body: RegisterIn, db: Session = Depends(get_db)):
    email = body.email.strip().lower()
    if not EMAIL_RE.match(email):
        raise HTTPException(400, "Geçerli bir e-posta adresi girin")
    if not email.endswith("@" + ALLOWED_EMAIL_DOMAIN):
        raise HTTPException(400, f"Yalnızca üniversite e-posta adresi kabul edilir (@{ALLOWED_EMAIL_DOMAIN})")
    if body.password != body.password_confirm:
        raise HTTPException(400, "Şifreler eşleşmiyor")
    if not body.consent:
        raise HTTPException(400, "Profil görünürlüğü ve iletişim onayı gereklidir")
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(409, "Bu e-posta adresiyle kayıtlı bir hesap zaten var")
    u = User(first_name=body.first_name.strip(), last_name=body.last_name.strip(), email=email,
             password_hash=hash_password(body.password))
    u.profile = Profile(contact_visible=True, profile_visible=True)
    db.add(u)
    db.commit()
    return _resp(u)


@router.post("/login")
def login(body: LoginIn, db: Session = Depends(get_db)):
    u = db.scalar(select(User).where(User.email == body.email.strip().lower()))
    if not u or not verify_password(body.password, u.password_hash):
        raise HTTPException(401, "E-posta veya şifre hatalı")
    return _resp(u)
