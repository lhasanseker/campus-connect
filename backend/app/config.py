import os
import secrets
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")
# Model önbellekteyse internete çıkma (demo ağ bağımsız). İlk kurulumda HF_HUB_OFFLINE=0 verin.
os.environ.setdefault("HF_HUB_OFFLINE", "1")

SECRET_KEY = os.getenv("SECRET_KEY") or secrets.token_urlsafe(48)  # yoksa her açılışta rastgele (oturumlar düşer)
ALLOWED_EMAIL_DOMAIN = os.getenv("ALLOWED_EMAIL_DOMAIN", "ogr.kampus.test").strip().lower()
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{(BASE_DIR / 'campusconnect.db').as_posix()}")
DEMO_MODE = os.getenv("DEMO_MODE", "true").lower() == "true"
AI_MODE = os.getenv("AI_MODE", "embedding").lower()
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "paraphrase-multilingual-MiniLM-L12-v2")
ACCESS_TOKEN_DAYS = int(os.getenv("ACCESS_TOKEN_DAYS", "7"))
AUTO_SEED = os.getenv("AUTO_SEED", "true").lower() == "true"
