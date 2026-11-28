# AGENTS.md — Ortak ajan kuralları (Claude, Codex, diğerleri)

Önce oku: `PROGRESS.md` (aktif görev, durum) → `TASKS.md` → gerekirse `PROJECT.md`, `API_CONTRACT.md`, `DECISIONS.md`, `docs/ARCHITECTURE.md`.

## Kurallar
- Son teslim **15.00**. 14.15'ten sonra yeni büyük özellik yok; 15.00'ten sonra commit yok.
- P0 > P1 > P2. Kapsam dışı (PROJECT.md §23) hiçbir şey ekleme.
- Sentetik veri, ücretli API yok, gerçek e-posta gönderme yok, `.env` commit yok, şifreler bcrypt.
- AI çıktısı elle hazırlanmaz; bulunamayan alan `null`. Başarısız test/özellik gizlenmez.
- API değişirse `API_CONTRACT.md` + `backend/app/schemas.py` + `mobile/types/api.ts` birlikte.
- Yeni önemli göreve başlamadan **PROGRESS.md "Aktif görev"** satırını güncelle; görev bitince TASKS.md'de işaretle (yalnızca doğrulandıysa).
- Küçük anlamlı commit'ler. Gereksiz refactor yok.
- Expo SDK 58: paket eklerken `npx expo install`, `mobile/AGENTS.md`'deki Expo notlarına uy.

## Önemli tuzaklar
- **Metro (Expo) OneDrive klasöründe dosya değişikliklerini İZLEMİYOR**: kod değiştirince Expo'yu durdurup `npx expo start --web --clear` ile yeniden başlatın, yoksa eski paket sunulur.
- Backend `--reload` olmadan çalışıyor: Python değişikliğinden sonra yeniden başlatın.
- Expo SDK 58'de kaydedilmemiş değişiklik koruması için `usePreventRemove` (expo-router'dan) kullanılır; `beforeRemove` dinleyicisi web'de tetiklenmedi.
- E2E/manuel testler demo hesabını değiştirir; demo öncesi `.\start.ps1 -Web -Reset` veya yalnızca Elif'i seed değerlerine API ile geri yükleyin.

## Ortam
- Python venv (OneDrive dışında): `C:\Users\hasan\.venvs\campus-connect\Scripts\python.exe` (Python 3.12, torch CPU, sentence-transformers kurulu)
- Backend: `cd backend; <venv python> -m uvicorn app.main:app --host 0.0.0.0 --port 8000`
- Testler: `cd backend; <venv python> -m pytest -q`
- Mobil: `cd mobile; npx expo start` (web: `w`), tip kontrol `npx tsc --noEmit`
