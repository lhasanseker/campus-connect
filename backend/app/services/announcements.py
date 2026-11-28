"""E-posta → analiz → duyuru kaydı (+ basit tekrar tespiti)."""
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..ai.email_analyzer import analyze_email
from ..ai.embedding_service import embeddings
from ..models import Announcement, Email

DUP_THRESHOLD = 0.92


def ann_vec_text(a: Announcement) -> str:
    from ..ai.announcement_matcher import _ann_text
    return _ann_text(a)


def ingest_email(db: Session, subject: str, sender: str, body: str, received_at: datetime | None = None,
                 sample_id: str | None = None) -> Announcement:
    em = Email(subject=subject, sender=sender, body=body, sample_id=sample_id,
               received_at=received_at or datetime.now(), analysis_status="pending")
    db.add(em)
    db.flush()
    try:
        r = analyze_email(subject, sender, body, em.received_at)
    except Exception:
        em.analysis_status = "failed"
        db.commit()
        raise
    a = Announcement(email_id=em.id, **{k: v for k, v in r.items() if k != "original_content"})
    a.email = em
    # Tekrar tespiti: aynı başlık veya çok yüksek anlamsal benzerlik
    v_new = embeddings.encode_one(f"{a.title}. {a.summary}")
    for old in db.scalars(select(Announcement).where(Announcement.duplicate_of.is_(None))):
        if embeddings.cos(v_new, embeddings.encode_one(f"{old.title}. {old.summary}")) >= DUP_THRESHOLD:
            a.duplicate_of = old.id
            break
    em.analysis_status = "done"
    db.add(a)
    db.commit()
    return a
