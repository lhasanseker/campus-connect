import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .ai.embedding_service import embeddings
from .config import ALLOWED_EMAIL_DOMAIN, AUTO_SEED, DEMO_MODE
from .db import Base, SessionLocal, engine
from .models import User
from .routers import announcements, auth, network, profile, projects

logging.basicConfig(level=logging.INFO)


@asynccontextmanager
async def lifespan(app: FastAPI):
    embeddings.load()
    Base.metadata.create_all(engine)
    _migrate_collab()
    if AUTO_SEED:
        with SessionLocal() as db:
            empty = db.query(User).first() is None
        if empty:
            from seed.seed import run_seed
            run_seed()
    yield


def _migrate_collab():
    """Eski iş birliği değerlerini yeni sabit seçeneklere taşır (veri kaybı yok, idempotent)."""
    from .models import ProfileTag
    from .vocab import COLLAB_MIGRATION
    with SessionLocal() as db:
        for t in db.query(ProfileTag).filter(ProfileTag.tag_type == "collab", ProfileTag.value.in_(list(COLLAB_MIGRATION))):
            t.value = COLLAB_MIGRATION[t.value]
        db.commit()


app = FastAPI(title="CampusConnect AI API", version="1.0", lifespan=lifespan,
              description="Doğru insan, doğru fırsat, doğru zaman. Tüm veriler sentetiktir.")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
for r in (auth.router, profile.router, projects.router, announcements.router, network.router):
    app.include_router(r)
if DEMO_MODE:
    from .routers import demo
    app.include_router(demo.router)


@app.get("/health", tags=["health"])
def health():
    return {"status": "ok", "ai_mode": embeddings.mode, "model": embeddings.model_name,
            "demo_mode": DEMO_MODE, "allowed_domain": ALLOWED_EMAIL_DOMAIN}
