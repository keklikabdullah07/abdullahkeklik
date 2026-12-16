# Spec 0035 — Vitrinde Gerçek Ürünler (Rehabis, Kreş Yanımda)

## Metadata
- **Durum:** `Approved (Kullanıcı onayladı, 2026-12-15)`
- **Risk Seviyesi:** `STANDARD`
- **Yazar:** Abdullah Keklik & AI
- **Tarih:** 2026-12-15
- **Mod:** PERSUADE / READ
- **Yüzey(ler):** `/` (vitrin), `/works/[slug]`

## 1. Problem
Vitrinde karışık ve görselsiz projeler var. Kullanıcı gerçek ürünlerini, tanıtım siteleriyle birlikte göstermek istiyor.

## 2. Kapsam
### İçinde
1. Vitrin yalnızca Rehabis ve Kreş Yanımda'yı gösterir; diğer kayıtlar çıkar (git geçmişinde kalır).
2. Her iki proje tanıtım sitesine link verir ve tanıtım sitesinin ekran görüntüsünü önizleme olarak kullanır.
3. Kaynak kod linki gösterilmez. Kaynak rozeti metni "Özel proje" olur (NDA iddiası yoktur).
4. Detay sayfasındaki dış bağlantı butonunun metni "SİTEYE GİT" olur.

### Dışında
- Tasarım: renk, yazı tipi, yerleşim, animasyon, hero videosu, iletişim formu DEĞİŞMEZ.
- Giriş ve hakkımda metinleri; uygulama içi ekran görüntüleri (kullanıcı sonra verecek); proje metinlerinin EN/KU çevirisi.

## 3. Kabul Kriterleri
- [x] AC-1: Vitrinde sırayla Rehabis ve Kreş Yanımda vardır; eski proje adresleri 404 döner.
- [x] AC-2: İki projenin önizleme görseli gerçekten yüklenir ve üç dilde alt metni vardır.
- [x] AC-3: Her projede tanıtım sitesi linki vardır; hiçbir link özel bir deneme ortamına veya depoya gitmez (birim test korur).
- [x] AC-4: Sitede "NDA" ifadesi geçmez.
- [x] AC-5: Bileşenlerin className ve yerleşimi değişmez.
- [x] AC-6: `bash scripts/check` ve Playwright testleri geçer.
