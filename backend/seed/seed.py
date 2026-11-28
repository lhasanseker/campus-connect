"""Sentetik veriyi yükler ve e-postaları GERÇEK analiz motorundan geçirir.
Kullanım (backend klasöründe):  python -m seed.seed  [--reset]"""
import sys
import time
from datetime import datetime, timedelta

import bcrypt

from app.ai.embedding_service import embeddings
from app.config import ALLOWED_EMAIL_DOMAIN
from app.db import Base, SessionLocal, engine
from app.models import Profile, ProfileTag, Project, ProjectSkill, ProjectTechnology, User
from app.services.announcements import ingest_email
from seed.data_emails import EMAILS
from seed.data_students import DEMO_PASSWORD, STUDENTS

_TR = str.maketrans("çğıöşüÇĞİÖŞÜ", "cgiosuCGIOSU")


def email_for(first: str, last: str) -> str:
    return f"{first}.{last}".translate(_TR).lower().replace(" ", "") + "@" + ALLOWED_EMAIL_DOMAIN


def run_seed(reset: bool = False):
    t0 = time.perf_counter()
    embeddings.load()
    if reset:
        Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    pw_hash = bcrypt.hashpw(DEMO_PASSWORD.encode(), bcrypt.gensalt(rounds=10)).decode()  # tüm demo hesapları aynı şifre
    with SessionLocal() as db:
        if db.query(User).first():
            print("Veritabanı dolu, seed atlandı (yeniden yüklemek için --reset)")
            return
        for s in STUDENTS:
            u = User(first_name=s["first"], last_name=s["last"], email=email_for(s["first"], s["last"]), password_hash=pw_hash)
            u.profile = Profile(faculty=s["faculty"], department=s["department"], grade=s["grade"], about=s["about"],
                                career_goals=s["career"], contact_visible=True, profile_visible=True)
            # Gerçek kişilere ait olabilecek GitHub/LinkedIn bağlantıları bilinçli olarak eklenmez
            for field, ttype in (("interests", "interest"), ("hobbies", "hobby"), ("skills", "skill"),
                                 ("abilities", "ability"), ("technologies", "technology"), ("learning", "learning"),
                                 ("languages", "language"), ("collab", "collab")):
                u.tags.extend(ProfileTag(tag_type=ttype, value=v) for v in s[field])
            for p in s["projects"]:
                pr = Project(title=p["title"], description=p["description"], status=p["status"],
                             looking_for_teammates=p["looking"])
                pr.technologies = [ProjectTechnology(value=v) for v in p["technologies"]]
                pr.required_skills = [ProjectSkill(value=v) for v in p["skills"]]
                u.projects.append(pr)
            db.add(u)
        db.commit()
        now = datetime.now()
        for e in sorted(EMAILS, key=lambda x: -x["days_ago"]):
            ingest_email(db, e["subject"], e["sender"], e["body"], received_at=now - timedelta(days=e["days_ago"]))
    print(f"Seed tamam: {len(STUDENTS)} öğrenci, {len(EMAILS)} e-posta analiz edildi "
          f"({embeddings.method_label}) {time.perf_counter() - t0:.1f} sn")


if __name__ == "__main__":
    run_seed(reset="--reset" in sys.argv)
