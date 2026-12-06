# public/projects — Proje Önizleme Varlıkları

Bu klasör, vitrindeki her proje için **16:10** oranında önizleme görseli taşır.
Buradaki dosyalar **örnek (yer tutucu)** editoryal SVG'lerdir.

**Uzantı kuralı (çelişki yok):**

- Gerçek ekran görüntünüzü **aynı `.svg` dosya adıyla** bırakırsanız (ör. `chukar-engine-preview.svg`)
  **hiçbir kod değişikliği gerekmez** — `src/data/projects.ts` içindeki `previewImage` yolu zaten doğrudur.
- `.webp` veya `.png`'ye **geçerseniz** uzantı değiştiği için `src/data/projects.ts` içinde
  ilgili kaydın `previewImage` (ve galeri için `gallery[].src`) yolunu yeni uzantıyla güncellemeniz **zorunludur**.

## Adlandırma sözleşmesi

| Amaç | Dosya adı | Veri alanı |
|---|---|---|
| Ana önizleme (kart + detay hero) | `<slug>-preview.<svg\|webp\|png>` | `previewImage` |
| Galeri görseli 1, 2, 3… | `<slug>-01.<svg\|webp\|png>`, `<slug>-02`… | `gallery[].src` |

`slug` değeri `src/data/projects.ts` içindeki `slug` alanıyla **birebir aynı** olmalıdır.

## Önerilen ölçüler

- Oran: **16:10** (çerçeve `aspect-[16/10]` ile sabitlenir; farklı oran gönderirseniz `object-cover` ile kırpılır).
- Önerilen çözünürlük: **1200×750** (detay sayfası hero'su için yeterli; 2× için 1600×1000).
- Format: `.webp` (tercih edilen), `.png` veya `.svg`.
- Dosya boyutu: mümkünse **< 200 KB**; `loading="lazy"` + `decoding="async"` kullanılır.

## Gerçek ekran görüntüsü takma adımları

1. Ekran görüntüsünü `public/projects/<slug>-preview.webp` olarak kaydedin (eski `.svg` dosyasını silin).
2. Uzantı değiştiği için `src/data/projects.ts` içinde ilgili kaydın `previewImage` alanını güncelleyin:
   `previewImage: "/projects/<slug>-preview.webp"`
   (Yalnızca `.svg` dosyasını aynı adla değiştirdiyseniz bu adım **gerekmez**.)
3. `previewAlt` alanına üç dilde anlamlı bir açıklama yazın (görsel `alt` metni olarak kullanılır).
4. Galeri için `gallery: [{ src: "/projects/<slug>-01.webp", alt: "…" }, …]` ekleyin.
5. `npm run dev` ile `/` ve `/works/<slug>` yüzeylerini kontrol edin.

## Renk paleti (örnek varlıklar)

Örnek SVG'ler Partridge'ın topraklanmış paletini kullanır:

- Keten: `#FAF9F6`
- Derin obsidyen: `#090D16`
- Panel: `#141821`
- Sıcak bakır vurgu: `#B86B43`

**Yasaklar:** saf beyaz veya saf siyah zemin (palet dışı), mor-mavi gradyan,
stok clipart ve yapay zeka ikonu kullanmayın.

## Dayanıklılık

- `previewImage` tanımlı değilse veya görsel yüklenemezse `ProjectPreview` bileşeni
  **tipografik geri dönüş** yüzeyi çizer (başlık + kaynak rozeti + ince ızgara). Kırık görsel ikonu asla görünmez.
- Görsel yolu `/projects/` ile başlamalıdır.
