# Spec 0033 — Küratörlü Proje Önizlemeleri & Örnek Varlıklar (Faz 2: Curated Project Previews & Sample Assets)

## Metadata
- **Durum:** `Approved (Kullanıcı onayladı, 2026-12-06)`
- **Risk Seviyesi:** `STANDARD` (yeni veri alanları + vitrin/detay yüzeyinde görsel katman; auth/DB/PII/ödeme yok)
- **Yazar:** Abdullah Keklik & AI Chief Architect
- **Tarih:** 2026-12-06
- **Mod:** EXPERIENCE (ana sayfa vitrin indeksi) & READ (vaka analizi detayı)
- **Yüzey(ler):** Ana Sayfa `CuratedWorks`, `/works/[slug]`
- **UI:** EXPERIENCE · VISUAL_DENSITY=2-3 · keten zemin + kına/kehribar vurgu · küçük, grounded önizleme çerçeveleri
- **İlişkili Kararlar:** `DESIGN.md`, `AGENTS.md`, Spec 0032 (Faz 1 sadeleştirme; `CuratedWorks` sakin liste zemini), Faz 2 yön kararı (2026-12-06, RULED)

## 1. Problem
Spec 0032 sonrası vitrin, müşterinin karar hızını koruyan sakin bir **metin indeksi**dir; ancak projeler yalnızca başlık, tagline ve rozetlerle tanıtılıyor. Ziyaretçi (CTO, VP of Engineering, kurucu ortak) bir projenin *ne olduğunu* ve *nasıl göründüğünü* tek bakışta doğrulayamıyor; `/works/[slug]` vaka sayfasında ise hiçbir görsel kanıt (ekran görüntüsü, arayüz önizlemesi) yok.

Ayrıca veri katmanı bugün tek bir elle yazılmış diziye (`src/data/projects.ts`, 6 proje) ve ince bir servise (`src/services/projectService.ts`) dayanıyor; **hiçbir GitHub/GitLab metadata servisi yok**, `public/projects/` dizini hiç yok ve `Project` tipinde önizleme/galeri alanı bulunmuyor. Kullanıcı gerçek proje verisini ve gerçek ekran görüntülerini sonradan dakikalar içinde takabilmek için temiz, belgelenmiş bir **drop-in sözleşme** istiyor.

## 2. Küratörlü Mimari — Neden Kör Repo Dökümü Değil
**RULED (2026-12-06):** Vitrin, GitHub/GitLab hesabındaki tüm depoların otomatik kazınmasıyla (blind scraping / repo dump) doldurulmaz.

1. **Kalite sinyali:** Otomatik döküm, yarım bırakılmış deneysel depoları, fork'ları ve gürültüyü vitrine taşır; küratörlü seçki yalnızca en üst düzey profesyonel işleri gösterir.
2. **Marka güveni:** Vitrin bir "depo listesi" değil, editoryal bir seçkidir; her satır bilinçli olarak seçilmiş olmalıdır.
3. **NDA / özel işler:** GitHub/GitLab'da hiç bulunmayan kurumsal/özel projeler (Private/Corporate NDA) yalnızca elle küratörlenen kayıtlarla temsil edilebilir.
4. **Dayanıklılık:** Ağ bağımlılığı, rate-limit ve API değişiklikleri vitrini bozmamalıdır; yerel veri her zaman **anında** ve birincil doğruluktur.
5. **Öngörülebilir maliyet:** Her sayfa açılışında harici API çağrısı yapılmaz; zenginleştirme isteğe bağlı, açıkça listelenen herkese açık depolar için ve her zaman yerel geri dönüş (instant local fallback) ile çalışır.

## 3. Kapsam

### İçinde (In Scope)
1. **Küratörlü veri sözleşmesi (drop-in):** `src/data/projects.ts` tek doğruluk kaynağı olarak kalır; her kayıt `source: "github" | "gitlab" | "private"` ile işaretlenir ve elle seçilir. Şema, yeni proje eklemenin ve gerçek veriyi takmanın "dakikalar" sürdüğü, iyi belgelenmiş bir şablonla sunulur.
2. **Önizleme alanları:** `Project` tipine `previewImage?`, `previewAlt?` ve `gallery?: ProjectGalleryItem[]` (her öğe `src` + `alt: LocalizedText | string`) eklenir; alanlar isteğe bağlıdır, eksik olduklarında tipografik geri dönüş (graceful fallback) gösterilir.
3. **Örnek önizleme varlıkları:** `public/projects/` altında Partridge keten/obsidyen/kına-kehribar paletine uyan, temiz editoryal SVG (veya PNG) **örnek** önizleme dosyaları üretilir. Bunlar yer tutucudur; kullanıcı gerçek ekran görüntüleriyle aynı dosya adlarını değiştirerek takar.
4. **İsteğe bağlı metadata zenginleştirme:** Yalnızca `source` değeri `github`/`gitlab` olan ve veri dosyasında **açıkça listelenmiş** herkese açık depolar için (stars, son güncelleme, birincil dil, açıklama) salt-okunur bir zenginleştirme katmanı; hata/timeout/rate-limit durumunda **anında yerel veriye** düşer. Zenginleştirme hiçbir zaman render'ı bloklamaz ve vitrine yeni proje eklemez.
5. **Ana sayfa kompakt önizleme (`CuratedWorks`):** Her proje satırı/kartı; küçük ve grounded bir **16:10 önizleme çerçevesi** (`next/image` veya temiz `<img>` + anlamlı `alt`), kaynak rozeti (`GitHub` / `GitLab` / `Private`), teknoloji yığını ve `/works/[slug]` + canlı/repo bağlantılarını taşır.
6. **Detay sayfası (`/works/[slug]`):** Vaka analizinin üstünde belirgin bir **hero önizleme çerçevesi** + ileride ekran görüntüleri için hazır, boş bırakılabilen `gallery` yuvaları.
7. **i18n & erişilebilirlik korunur:** TR / EN / KU sözlükleri eşit anahtar kümesiyle genişler; WCAG AA kontrast, klavye navigasyonu, `focus-visible`, `prefers-reduced-motion` ve "tek etkileşimli varlık" ilkesi (içinde buton olan kart hover'da hareket etmez) bozulmaz.

### Dışında (Out of Scope)
- GitHub/GitLab hesaplarının otomatik taranması, tüm depoların listelenmesi, otomatik proje keşfi.
- Kullanıcı kimlik doğrulama, veritabanı, CMS, admin paneli, ödeme.
- Yeni animasyon koreografisi, yeni tasarım token'ı, yeni dil, yeni bağımlılık (LTS ve kararlı olmayan paket yok).
- Gerçek proje ekran görüntülerinin üretimi (kullanıcı sonradan takar; bu spec yalnızca örnek varlık ve sözleşme sağlar).
- `/works/[slug]` vaka içeriğinin (challenge/solution/impact) yeniden yazımı.

## 4. Veri & Varlık Drop-in Sözleşmesi
```ts
// src/types/project.ts (özet)
type ProjectSource = "github" | "gitlab" | "private";
interface Project {
  // ...mevcut alanlar korunur
  source: ProjectSource;
  previewImage?: string;   // "/projects/<slug>-preview.svg" — public/projects altında
  previewAlt?: string;     // i18n'den veya kayıttan; boşsa başlık türetilir
  gallery?: string[];      // "/projects/<slug>-01.png" ... ileride gerçek ekran görüntüleri
}
```
- Dosya adlandırma: `public/projects/<slug>-preview.<svg|png|webp>`, galeri için `<slug>-01`, `<slug>-02`…
- Örnek varlıklar: keten `#F4EFE6` / kumtaşı `#EAE1D2` / espresso `#1C1613` / kına `#C8532B` / kehribar `#D88934`; **mor-mavi gradyan, saf beyaz/siyah zemin, yapay zeka ikonu yok**.
- Önizleme görseli yoksa: aynı çerçevede tipografik geri dönüş (proje baş harfleri / başlık + disiplin) gösterilir; kırık görsel asla görünmez (`onError` koruması).
- Zenginleştirme yalnızca `source` değeri `github`/`gitlab` olan kayıtlar için ve `repoUrl` üzerinden **açıkça listelenmiş** depolara uygulanır; sonuç yerel kaydın üzerine yazmaz, yalnızca boş alanları tamamlar.

## 5. Kabul Kriterleri (Acceptance Criteria)
- [ ] AC-1: `src/data/projects.ts` küratörlü tek doğruluk kaynağı olarak kalır ve her kayıt `source: "github" | "gitlab" | "private"` taşır; vitrinde gösterilen proje sayısı veri dosyasındaki elle seçilmiş kayıtlarla birebir aynıdır — hiçbir otomatik repo taraması/kazıma kodu yoktur.
- [ ] AC-2: `Project` tipi `previewImage?`, `previewAlt?`, `gallery?: ProjectGalleryItem[]` (`alt: LocalizedText | string`) alanlarını içerir; alanlar isteğe bağlıdır ve eksik olduklarında hem ana sayfa hem detay sayfası tipografik geri dönüş gösterir (kırık görsel / boş çerçeve görünmez).
- [ ] AC-3: `public/projects/` altında her vitrin projesi için en az bir örnek önizleme dosyası vardır; dosyalar Partridge paletini kullanır, mor-mavi gradyan/saf beyaz/saf siyah içermez ve `tests/unit/ai-slop-purge.test.ts` tarama kapsamını kırmaz.
- [ ] AC-4: `CuratedWorks` her proje satırında kompakt (16:10) önizleme çerçevesi + anlamlı `alt`, kaynak rozeti (`GitHub` / `GitLab` / `Private`), teknoloji yığını ve `/works/[slug]` + canlı/repo bağlantılarını gösterir; mevcut filtre çubuğu ve sayımlar korunur, `mousemove` izleyen uçan hover kartı geri gelmez.
- [ ] AC-5: `/works/[slug]` sayfası vaka analizinin üstünde belirgin bir hero önizleme çerçevesi gösterir; `gallery` tanımlıysa galeri yuvaları, tanımlı değilse hiçbir boş/kırık galeri bloğu render edilmez.
- [ ] AC-6: İsteğe bağlı GitHub/GitLab metadata zenginleştirme yalnızca veri dosyasında açıkça listelenmiş herkese açık depolar için çalışır, render'ı bloklamaz ve hata/timeout/rate-limit durumunda anında yerel veriye düşer; ağ erişimi olmayan ortamda (CI) sayfa davranışı değişmez.
- [ ] AC-7: TR/EN/KU sözlükleri aynı üst düzey anahtar kümesini korur (yeni rozet/galeri/geri-dönüş metinleri üç sözlükte birlikte eklenir); WCAG AA kontrast, klavye navigasyonu, `focus-visible`, dokunma hedefi (≥32px desktop / ≥44px mobil) ve `prefers-reduced-motion` davranışı bozulmaz; `npx tsc --noEmit`, `npx biome check .`, `npx vitest run` ve `bash scripts/check` yeşildir.
- [ ] AC-8: Playwright (headless Chromium) ile doğrulanır: `#curated-works` içinde her satırda önizleme çerçevesi görünür ve `boundingBox().width > 0` / `height > 0`; en az bir `/works/[slug]` sayfasında hero önizleme görünür; `getByRole`/`getByAltText` ile erişilebilirlik doğrulanır ve konsolda kırık görsel (404) hatası yoktur.

## 6. Tasarım İlkeleri
- **Küratörlü seçki > depo dökümü:** Vitrin bilinçli bir editoryal seçkidir; otomatiklik yalnızca isteğe bağlı metadata tamamlamasında ve yalnızca açıkça listelenmiş depolar için kabul edilir.
- **Yerel veri birincil:** Ağ hiçbir zaman doğruluk kaynağı değildir; her zenginleştirme yerel kaydın gerisinde kalır.
- **Sakinlik > Gösteriş:** Önizleme küçük, grounded ve taranabilir; kart hover'da kalkmaz (tek etkileşimli varlık ilkesi).
- **Anti-AI-Slop:** Mor-mavi gradyan, saf beyaz/siyah zemin, yapay zeka ikonu, kart içinde kart yok.
- **Dayanıklılık:** Eksik görsel, uzun başlık ve uzun etiket listesi kırılmaz; `truncate` ve tipografik geri dönüş zorunludur.

## 7. Açık Sorular — Çözüldü (RULED, Kullanıcı onayı 2026-12-06)
- **UNK-1 → SVG (RULED):** Örnek önizleme varlıkları `public/projects/` altında temiz, editoryal **16:10 SVG** dosyalarıdır (`<slug>-preview.svg`, `viewBox="0 0 800 500"`). Küçük, ölçeklenebilir ve palet token'larına bağlıdır; kullanıcı aynı dosya adını `.webp`/`.png` gerçek ekran görüntüsüyle değiştirip `src/data/projects.ts` içindeki `previewImage` / `gallery` alanlarını güncellemesi yeterlidir.
- **UNK-2 → Sunucu tarafı + önbellek (RULED):** İsteğe bağlı GitHub/GitLab metadata zenginleştirmesi **sunucu tarafında**, `next: { revalidate: 3600 }` önbellekli ve `AbortSignal.timeout(2500)` ile zaman sınırlıdır. Ağ erişilemezse, depo `private` ise veya hata/timeout/rate-limit oluşursa **sessizce yerel küratörlü veriye** düşer; render'ı asla bloklamaz, istemciye taşınmaz, vitrine proje eklemez. `DISABLE_REMOTE_REPO_FETCH=1` ile tamamen kapatılabilir.
  **Uygulama durumu:** `enrichProjects` (`src/services/repoMetadataService.ts`) **uygulanmış ve birim testleriyle doğrulanmıştır** (`tests/unit/repo-metadata.test.ts`); isteğe bağlı, sunucu-taraflı bir yardımcıdır ve canlı GitHub/GitLab istatistikleri etkinleştirildiğinde bağlanmaya hazırdır. Şu anda hiçbir sayfa render'ı bu yardımcıyı çağırmaz; vitrin tamamen yerel küratörlü veriden beslenir.
- **UNK-3 → Yerelleştirilmiş NDA rozeti (RULED):** `source: "private"` kayıtlar müşteri sırrı ifşa etmeden yerelleştirilmiş rozet gösterir: TR `"Kurumsal / NDA"`, EN `"Enterprise / NDA"`, KU `"Sazî / NDA"`. Detay sayfasında da aynı ifade kullanılır; özel/kurumsal kayıtlarda repo URL'si bulunmaz.
- **UNK-4 → Masaüstünde sol, mobilde tam genişlik (RULED):** `CuratedWorks.tsx` üzerinde kompakt 16:10 önizleme masaüstünde (`md+`) satırın **solunda** sabit genişlikte (`md:w-44 lg:w-52 shrink-0`), mobilde başlığın **altında tam genişlikte** durur.
