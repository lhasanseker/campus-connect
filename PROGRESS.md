# PROGRESS — gerçek durum

**Aktif aşama:** 3 — Mobil uygulama
**Aktif görev:** Mobil: tema, API katmanı, oturum, auth ekranları, sekmeler
**Son güvenli commit:** `2147872` PHASE 0
**AI modeli:** `paraphrase-multilingual-MiniLM-L12-v2` (sentence-transformers, CPU) — yerel LLM yok (DECISIONS D1-D4)
**Alternatif AI:** E-posta analizi regex/kural + embedding extractive özet + zero-shot kategori; model yüklenemezse TF-IDF.

## Tamamlanan
- Ortam doğrulandı (Python 3.12 venv, torch 2.15 CPU, ST modeli indirildi; Expo SDK 58 iskelet, tsc + web export OK)

## Eksik
- Tüm backend ve mobil özellikleri (bkz. TASKS.md)

## Bilinen hatalar
- Yok

## Son test sonuçları
- Embedding: warm load 5.8 sn, encode 3 cümle 33 ms, benzerlik robotik↔robotik 0.63 / robotik↔kitap 0.19
- Mobil tsc OK, expo export web OK

## Çalıştırma
Bkz. README.md

## Devam eden değişiklikler
- Yok

## Ajan devri notları
- Ev dizini (C:\Users\hasan) ayrı bir git deposu; proje kendi deposunda: `campus-connect/.git`.
- venv OneDrive dışında; yeni venv kurma, mevcut olanı kullan.
