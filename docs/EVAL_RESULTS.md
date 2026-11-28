# AI Ölçüm Sonuçları

Tarih: 2026-11-28 13:49 · Yöntem: kural/regex + `embedding:paraphrase-multilingual-MiniLM-L12-v2` · Komut: `python -m eval.eval_ai`

> Ölçümler tamamen sentetik, küçük (10 e-posta) ve elle etiketlenmiş bir doğrulama setiyle yapılmıştır. Gerçek kampüs e-postalarındaki başarıyı temsil etmez.

> Şeffaflık notu: İlk ölçümde konum 6/10, kategori 9/10 çıktı. Konum kodlarının (ör. `Lab-3'te`, `Amfi 1'de`) kesilmesi ve başlıktaki kategori kelimelerinin dikkate alınmaması düzeltildi. Kurallar bu set görülerek iyileştirildiği için aşağıdaki değerler iyimser olabilir; bağımsız bir test seti henüz yok.

## E-posta bilgi çıkarma (10 e-posta, seed verisinden bağımsız)

| Alan | Doğru |
|---|---|
| event_date | 10/10 |
| event_time | 10/10 |
| location | 10/10 |
| deadline | 10/10 |
| category | 9/10 |
| E-postada olmayan alanların null dönmesi (uydurmama) | 17/17 |

- Özetin orijinale göre ortalama kısalma oranı: **%19**
- Analiz süresi (e-posta başına): ortalama **55 ms**, en fazla 161 ms

## Eşleştirme, arama ve sıralama (seed verisi üzerinde)

| Ölçüt | Sonuç |
|---|---|
| Beklenen duyuruların kişiselleştirilmişte bulunma oranı | 8/8 |
| Uygun olmayan duyuruların dışarıda kalma oranı | 6/6 |
| Beklenen öğrencilerin ilk 5 öneride bulunma oranı | 6/6 |
| 'React Native' araması: beklenen öğrenciler | 9/9 (fazladan: 0) |
| Türkçe alfabetik sıralama doğru mu | Evet |
| Kişiselleştirilmiş duyuru isteği ortalama süre | 139 ms (30 duyuru) |
| Network öneri isteği ortalama süre | 342 ms (25 öğrenci) |

## Hatalı çıkarımlar

- `Akademik Takvim Değişikliği` · category: beklenen `Genel üniversite duyuruları`, bulunan `Akademik projeler`
