# CampusConnect AI

**Doğru insan, doğru fırsat, doğru zaman.**

Üniversite e-posta duyurularını yerel yapay zekâ ile analiz edip öğrenciye göre kişiselleştiren ve öğrencilerin yetkinlik/proje bazlı birbirini keşfetmesini sağlayan mobil uygulama (hackathon MVP). Tüm veriler sentetiktir; ücretli API kullanılmaz.

## Hızlı başlangıç (Windows)
```powershell
.\start.ps1 -Web -Reset   # backend (yeni pencere) + Expo Web, DB'yi sıfırlayıp yeniden analiz eder
.\start.ps1               # backend + Expo (telefonda Expo Go ile QR)
```
- Backend: http://localhost:8000 · Swagger: http://localhost:8000/docs
- Web: http://localhost:8081 (tarayıcıda mobil görünüm için F12 → cihaz modu)
- Demo hesabı: `elif.yilmaz@ogr.kampus.test` / `Demo1234!` (tüm sentetik hesaplar aynı şifre). Senaryolar: [DEMO.md](DEMO.md)

## Elle kurulum
```powershell
# Python 3.12 venv (bu makinede hazır: C:\Users\hasan\.venvs\campus-connect)
py -3.12 -m venv C:\Users\hasan\.venvs\campus-connect
$py = "C:\Users\hasan\.venvs\campus-connect\Scripts\python.exe"
& $py -m pip install torch --index-url https://download.pytorch.org/whl/cpu
& $py -m pip install -r backend\requirements.txt
copy .env.example backend\.env      # SECRET_KEY'i değiştirin
cd backend
$env:HF_HUB_OFFLINE="0"; & $py -m seed.seed --reset   # ilk seferde embedding modelini indirir (~470 MB)
& $py -m uvicorn app.main:app --host 0.0.0.0 --port 8000
cd ..\mobile; npm install; npx expo start
```
Telefon backend'e laptop'un LAN IP'si üzerinden bağlanır (Expo `hostUri`'den otomatik). Gerekirse `mobile/.env` içinde `EXPO_PUBLIC_API_URL=http://<IP>:8000`.

## Testler ve ölçüm
```powershell
cd backend
& $py -m pytest -q          # 16 test: auth, alan adı, profil, proje sahipliği, analiz, eşleştirme, arama, demo
& $py -m eval.eval_ai       # AI ölçümleri → docs/EVAL_RESULTS.md
cd ..\mobile; npx tsc --noEmit
```

## AI yaklaşımı (dürüst özet)
- **Yerel LLM yok** (Ollama kurulu değildi, ~3 GB indirme ~30 dk sürecekti; bkz. DECISIONS.md).
- **E-posta analizi:** kural/regex ile tarih, saat, konum, son başvuru, hedef kitle, koşullar, bağlantı, sınıf/bölüm kısıtları; **embedding tabanlı extractive özet**; **embedding + anahtar kelime ile zero-shot kategori**; sözlük + embedding ile etiketler. Bulunamayan alan `null`.
- **Eşleştirme:** `paraphrase-multilingual-MiniLM-L12-v2` (sentence-transformers, CPU) + cosine similarity + etiket örtüşmesi, ağırlıklı skor; zorunlu koşullar ayrı kontrol; tamamlayıcı yetkinlikler ayrı skor. Model yüklenemezse TF-IDF yedeği (`/health` → `ai_mode`).
- **Arama:** AI kullanmaz; Türkçe normalize + Türkçe alfabetik sıralama.

## Yapı
`backend/` FastAPI + SQLAlchemy + SQLite · `mobile/` Expo SDK 58 + Expo Router + TypeScript · `docs/` mimari, ölçümler
Proje hafızası: PROJECT.md (gereksinimler) · AGENTS.md (ajan kuralları) · PROGRESS.md (durum) · TASKS.md · API_CONTRACT.md · DECISIONS.md

## Ekip
Bu proje bir hackathon kapsamında birlikte geliştirildi:
- [Hasan Şeker](https://github.com/lhasanseker)
- [Nazire Aygündüz](https://github.com/NazireAygunduz)
