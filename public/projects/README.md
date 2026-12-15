# public/projects — Proje Ekran Görüntüleri

Bu klasör gerçek proje ekran görüntüleri içindir. Şu an iki tanıtım sitesi ekran görüntüsü içerir:
`rehabis-preview.webp` ve `kresyanimda-preview.webp`; her ikisi de ilgili ürünün tanıtım
sitesinin ana sayfasının 1200×750 ölçüsündeki görüntüsüdür.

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
