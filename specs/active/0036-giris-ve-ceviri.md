# Spec 0036 — Giriş Metni, Proje Çevirileri ve Detay Sayfası Dili

## Metadata
- **Durum:** `Approved (Kullanıcı onayladı, 2026-12-15)`
- **Risk Seviyesi:** `STANDARD`
- **Yazar:** Abdullah Keklik & AI
- **Tarih:** 2026-12-15
- **Mod:** PERSUADE / READ
- **Yüzey(ler):** `/`, `/works/[slug]`

## 1. Problem
Giriş metni kime ne yapıldığını söylemiyor; Rehabis'in gerçek kullanımı ana sayfada görünmüyor; dil EN/KU seçilince proje metinleri ve detay sayfası Türkçe kalıyor. Vitrinden detaya tıklama testi bir kez nedeni bilinmeden düştü.

## 2. Kapsam
### İçinde
1. Onaylanan giriş metni üç dilde.
2. Rehabis'in vitrin satırında aktif kullanım bilgisi.
3. Proje metinleri ve detay sayfası etiketleri üç dilde.
4. Tıklama testindeki düşmenin kök nedeninin kanıtla bulunması.
5. Site adresi her yerde abdullahkeklik.com.tr olur (var olmayan .dev adresi kaldırılır).

### Dışında
- Tasarım: className, yerleşim, renk, yazı tipi, animasyon, video DEĞİŞMEZ.
- Dile göre ayrı URL ve metadata (metadata Türkçe kalır); yayına alma.

## 3. Kabul Kriterleri
- [x] AC-1: Giriş metni onaylanan metindir (TR) ve EN/KU karşılıkları vardır.
- [x] AC-2: Rehabis'in aktif kullanıldığı ana sayfada okunur.
- [x] AC-3: EN ve KU seçiliyken vitrinde ve detay sayfasında Türkçe arayüz veya proje metni kalmaz.
- [x] AC-4: Detay sayfasının className'leri ve işaretlemesi taşınırken değişmez.
- [x] AC-5: Tıklama düşmesinin nedeni kanıtlanır; ziyaretçiyi etkiliyorsa düzeltilir.
- [x] AC-6: `bash scripts/check` ve Playwright testleri geçer.

## 4. Onayda Doğrulanacaklar
- Kürtçe metinler kullanıcı tarafından okunmalıdır.
