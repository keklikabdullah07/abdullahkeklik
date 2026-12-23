# public/projects — Proje Ekran Görüntüleri

Bu klasör proje ekran görüntüleri içindir.

- `kresyanimda-preview.webp`, `rehasyon-preview.webp`: tanıtım sitesinin ana sayfası (kapak, 16:10).
  Rehasyon kapağı paylaşım (Open Graph) görseli olarak da kullanılır.
- `rehasyon-ogrenciler.webp`, `rehasyon-raporlar.webp`, `rehasyon-yoklama.webp`: örnek verili panel
  görünümleri (1600×1154). Proje sayfasının bölümlerinde altyazıyla gösterilir; bir proje en çok
  3 bölüm görseli alır (`sections[].image` alanı, `src/data/projects.ts`).

## Ekran görüntüsü ekleme adımları

1. Görseli `public/projects/<slug>-preview.webp` olarak kaydedin
   (`slug` = `src/data/projects.ts` içindeki `slug` alanı).
2. `src/data/projects.ts` içinde ilgili kayda `previewImage: "/projects/<slug>-preview.webp"` ekleyin.
3. `previewAlt` alanına üç dilde anlamlı bir açıklama yazın (görsel `alt` metni olarak kullanılır).
4. Galeri için `gallery: [{ src: "/projects/<slug>-01.webp", alt: "…" }]` ekleyin.
5. `npm run dev` ile `/` ve `/works/<slug>` yüzeylerini kontrol edin.

## Önerilen ölçüler

- Oran: **16:10** (çerçeve `aspect-[16/10]` ile sabitlenir; farklı oran `object-cover` ile kırpılır).
- Çözünürlük: **1200×750** (2× için 1600×1000).
- Format: `.webp` (tercih edilen) veya `.png`.
- Dosya boyutu: mümkünse **< 200 KB**.

## Kurallar

- Yalnızca gerçek ekran görüntüsü koyun; yer tutucu veya yapay görsel kullanmayın.
- Saf beyaz/siyah zemin, mor-mavi gradyan ve stok clipart kullanmayın.
- Görsel yolu `/projects/` ile başlamalıdır.
