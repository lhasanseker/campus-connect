# CampusConnect AI

**Doğru insan, doğru fırsat, doğru zaman.**

Üniversite e-posta duyurularını yerel yapay zekâ ile özetleyip öğrenciye göre kişiselleştiren ve öğrencilerin yetkinlik/proje bazlı birbirini keşfetmesini sağlayan mobil uygulama (hackathon MVP). Tüm veriler sentetiktir; ücretli API kullanılmaz.

## Yapı
- `mobile/` — Expo SDK 58, React Native, TypeScript, Expo Router
- `backend/` — FastAPI, SQLAlchemy, SQLite, sentence-transformers (yerel, CPU)
- `docs/` — gereksinimler, mimari, API sözleşmesi, yol haritası, ilerleme

## AI yaklaşımı (dürüst özet)
- E-posta analizi **LLM değildir**: kural/regex tabanlı alan çıkarma + çok dilli embedding modeliyle extractive özetleme ve zero-shot kategori sınıflandırma.
- Eşleştirme: `paraphrase-multilingual-MiniLM-L12-v2` embedding + cosine similarity + etiket örtüşmesi, ağırlıklı skor. Model yüklenemezse TF-IDF yedeği (`/health` → `ai_mode`).
- Uyum skoru algoritmik bir "profil uyum skoru"dur, başarı olasılığı değildir.

## Çalıştırma
```powershell
# Backend (Python 3.12 venv OneDrive dışında)
C:\Users\hasan\.venvs\campus-connect\Scripts\Activate.ps1
cd backend
copy ..\.env.example .env
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
# Swagger: http://localhost:8000/docs

# Mobil
cd mobile
npx expo start          # Expo Go (aynı ağ)  |  w tuşu → Expo Web
```

Ayrıntılar: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/API_CONTRACT.md](docs/API_CONTRACT.md), [docs/PROGRESS.md](docs/PROGRESS.md).
