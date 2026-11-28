"""DEMO ENDPOINTLERİ — yalnızca DEMO_MODE=true iken kayıtlıdır. Sentetik e-postayı içeri aktarır ve canlı analiz eder."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..ai import announcement_matcher as am
from ..ai.profile_text import build_view
from ..db import get_db
from ..models import Email, User
from ..schemas import DemoEmailIn
from ..security import get_current_user
from ..services.announcements import ingest_email
from ..services.serializers import announcement_dict
from seed.data_emails import DEMO_INBOX

router = APIRouter(prefix="/demo", tags=["demo (yalnızca DEMO_MODE)"])


@router.get("/emails/samples")
def samples(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    imported = set(db.scalars(select(Email.sample_id).where(Email.sample_id.is_not(None))))
    return [{"sample_id": s["id"], "subject": s["subject"], "sender": s["sender"], "imported": s["id"] in imported}
            for s in DEMO_INBOX]


@router.post("/emails/import", status_code=201)
def import_email(body: DemoEmailIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    sample_id = None
    if body.sample_id:
        s = next((x for x in DEMO_INBOX if x["id"] == body.sample_id), None)
        if not s:
            raise HTTPException(404, "Örnek e-posta bulunamadı")
        if db.scalar(select(Email).where(Email.sample_id == s["id"])):
            raise HTTPException(409, "Bu örnek e-posta zaten aktarıldı")
        subject, sender, text, sample_id = s["subject"], s["sender"], s["body"], s["id"]
    else:
        if not (body.subject and body.body and len(body.body.strip()) >= 20):
            raise HTTPException(400, "Konu ve en az 20 karakterlik e-posta metni gerekli")
        subject, sender, text = body.subject, body.sender or "Demo Gönderici", body.body
    a = ingest_email(db, subject, sender, text, sample_id=sample_id)
    m = am.match(a, build_view(user))
    return {"email_id": a.email_id, "announcement": announcement_dict(a, False, False, m, detail=True), "match": m}
