# Spec 0039 — Hareket Azaltma Görünürlüğü

## Metadata
- **Durum:** `Approved (Kullanıcı kararı, 2026-12-25)`
- **Risk Seviyesi:** `STANDARD`
- **Yazar:** Abdullah Keklik & AI
- **Tarih:** 2026-12-25
- **Mod:** READ
- **Yüzey(ler):** `/`

UI: READ · VISUAL_DENSITY=4 · mevcut renk ve yazı biçimleri · yeni paket yok

## 1. Problem
Kullanıcı işletim sisteminde "hareketi azalt" (prefers-reduced-motion) açıkken `RevealOnScroll`
bileşeni sunucuda `opacity: 0` satır içi stiliyle `motion.div` olarak basılıyor; istemci tarafında
düz bir `<div>` ile değiştirildiğinde React sunucu satır içi stilini kaldırmıyor. Sonuç: Projeler
başlığı, Hakkımda, İletişim başlığı/butonları ve form görünmez kalıyor.

İkinci bulgu: `EditorialHero` ve `CuratedWorks` de `useReducedMotion()` sonucuna göre ilk
geometriyi (y/scale) değiştirdiği için sunucu HTML'i ile istemci ilk render'ı uyuşmuyor ve
hareket azaltma açıkken hidrasyon uyuşmazlığı (React konsol hatası) oluşuyor.

## 2. Kapsam
### İçinde
1. `RevealOnScroll` her zaman aynı `motion.div` döner; hareket azaltma açıkken animasyon yerine
   `animate={{ opacity: 1, y: 0 }}` ve `transition={{ duration: 0 }}` uygulanır.
2. Hareket azaltma kapalıyken mevcut kaydırma animasyonu (`whileInView`, `viewport`, `transition`) aynen kalır.
3. `EditorialHero` ve `CuratedWorks`'in ilk geometrisi her iki modda aynıdır; yalnız süre/gecikme
   sıfırlanır. Böylece sunucu HTML'i ile istemci render'ı birebir aynı kalır.
4. Bu davranışı ölçen Playwright testi (`tests/e2e/reduced-motion.spec.ts`) eklenir.

### Dışında
- Yeni renk, yazı tipi, paket; diğer bileşenler; yayın.

## 3. Kabul Kriterleri
- [x] AC-1: Hareket azaltma açıkken Projeler başlığı, Hakkımda, İletişim başlığı, WhatsApp ve e-posta
  bağlantıları ile form gerçekten görünür (etkin opaklık 1) ve animasyonsuz görünür.
- [x] AC-2: Hareket azaltma kapalıyken mevcut kaydırma-reveal animasyonu değişmez.
- [x] AC-3: Her iki modda da konsol/hidrasyon hatası oluşmaz.
- [x] AC-4: `scripts/check`, `next build` ve tüm e2e testleri geçer.

## 4. Onayda Doğrulanacaklar
- Tarayıcıda "hareketi azalt" açıkken içerik gerçekten okunabiliyor mu?
