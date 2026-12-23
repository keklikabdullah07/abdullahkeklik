# Spec 0038 — Rehasyon Proje Sayfası

## Metadata
- **Durum:** `Approved (Kullanıcı kararı, 2026-12-23)`
- **Risk Seviyesi:** `STANDARD`
- **Yazar:** Abdullah Keklik & AI
- **Tarih:** 2026-12-23
- **Mod:** READ
- **Yüzey(ler):** `/`, `/works/[slug]`

UI: READ · VISUAL_DENSITY=4 · mevcut renk ve yazı biçimleri · yeni paket yok

## 1. Problem
Ürünün adı Rehasyon oldu. Proje sayfası ürünün ne yaptığını anlatmıyor.

## 2. Kapsam
### İçinde
1. Ad, slug, id ve canlı adres Rehasyon olur; `/works/rehabis` kalıcı yönlendirilir.
2. `Project` tipine isteğe bağlı `sections` alanı; bölümler veri dosyasından gelir.
3. Rehasyon bölümleri: sorun, işlevler, roller, teknik kararlar, şu anki durum (tr/en/ku).
4. Tür satırı mobil uygulamanın geliştirilmekte olduğunu söyler.
5. Önizleme yolu `/projects/rehasyon-preview.webp`; bölümlerde en çok 3 ek görsel. Kapak ve üç panel görseli örnek veriyle, altyazılı eklenir.

### Dışında
- Yeni renk, yazı tipi, paket; Kreş Yanımda sayfası; eski spec'ler; yayın.

## 3. Kabul Kriterleri
- [x] AC-1: Vitrin ve sayfa "Rehasyon" adını ve https://rehasyon.com bağlantısını gösterir.
- [x] AC-2: `/works/rehabis` kalıcı yönlendirmeyle `/works/rehasyon`'a gider.
- [x] AC-3: Bölümler üç dilde eksiksizdir; `sections` olmayan projenin sayfası değişmez.
- [x] AC-4: Kapak ve 3 panel görseli (150 KB altı, lazy, boyutlu) alt metin ve altyazıyla üç dilde görünür; OG görseli kapaktır.
- [x] AC-5: 390 pikselde tek sütun, yatay taşma yok.
- [x] AC-6: tsc, lint, vitest ve `next build` geçer.

## 4. Onayda Doğrulanacaklar
- Kürtçe metinler ana dili konuşan biri tarafından okunmalıdır.
