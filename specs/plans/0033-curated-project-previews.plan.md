# Implementation Plan — Spec 0033 (Küratörlü Proje Önizlemeleri & Örnek Varlıklar, Faz 2)

> Bu plan **Spec 0033 onaylandıktan sonra** uygulanır. Uygulama `src/`, `tests/` ve `public/` dosyalarına dokunur; bu plan dokümanı tek başına kod değişikliği içermez.
> Risk: **STANDARD**. Dal: `feature/0033-curated-project-previews` (main'den açıldı).
> Bu çalıştırmada (spec/plan yazımı) **hiçbir `src/`, `public/`, `tests/` dosyası değiştirilmemiştir.**

## 0. Mevcut Durum Tespiti (kanıt: okunan dosyalar)
- `src/data/` → yalnızca `projects.ts` (6 elle yazılmış kayıt; hepsi `source: "github"`, `githubUrl` zorunlu).
- `src/services/` → yalnızca `projectService.ts` (saf, senkron, yerel: `getAllProjects`, `getProjectBySlug`, `getNextProject`, `getFilteredProjects`, `getProjectCounts`, `isSystemsProject`).
- **GitHub/GitLab API servisi yok**, hiçbir ağ çağrısı yok, `fetch`/önbellek katmanı yok.
- `src/types/project.ts` → `ProjectSource = "github" | "gitlab" | "curated"`; `previewImage` / `previewAlt` / `gallery` alanı **yok**.
- `public/projects/` **yok** (mevcut görseller logo/madalyon/hero varlıkları).
- `next.config.ts` → `images` yapılandırması yok (yerel `public` görselleri için sorun değil; harici görsel kullanılmayacak).
- `CuratedWorks.tsx` → satır listesi; `project.source === "gitlab"` için `GitBranch` ikonu, aksi halde `Github`; önizleme çerçevesi yok.
- `/works/[slug]/page.tsx` → `next/image` yalnızca logoda; hero'da görsel yok; `generateStaticParams` tüm projeleri statik üretiyor.
- `tests/unit/projects.test.ts` → **tüm projelerin `source === "github"` ve `githubUrl` içermesini zorunlu tutuyor** (küratörlü GitLab/Private kayıtlar eklendiğinde güncellenmeli).
- `tests/unit/projects-detail.test.ts` → her proje için challenge/solution/impact(≥3)/deliverables(≥2) ve slug biçimi zorunlu.
- i18n: `src/types/i18n.ts` + `src/locales/{tr,en,ku}.json`; `curatedWorks` altında 8 anahtar var, önizleme/rozet/galeri metinleri yok.

## 1. Değiştirilecek Dosyalar

### 1.1 Veri & Tip
| # | Dosya | Değişiklik |
|---|---|---|
| 1 | `src/types/project.ts` | `ProjectSource` → `"github" | "gitlab" | "private"` (`"curated"` kullanılmıyorsa kaldırılır; kullanılıyorsa geriye uyum için korunur). `Project`'e `previewImage?: string`, `previewAlt?: string`, `gallery?: string[]` eklenir. `source` isteğe bağlı olmaktan çıkarılıp zorunlu yapılır (küratörlü sözleşme). |
| 2 | `src/data/projects.ts` | Her kayıt için `source`, `previewImage` (`/projects/<slug>-preview.svg`), `previewAlt` (TR kaynak metin; i18n anahtarı varsa o kullanılır) eklenir; en az bir `source: "private"` örnek kayıt şablonu (NDA ifadeli `client`) ve bir `gitlab` örneği şemayı belgeler. Dosyanın başına **drop-in kılavuzu** yorum bloğu: "yeni proje eklemek için bu şablonu kopyalayın, `public/projects/<slug>-preview.*` dosyasını bırakın, hepsi bu kadar". |
| 3 | `src/services/projectService.ts` | Saf/senkron API **korunur** (mevcut tüketiciler kırılmasın). Yeni: `getProjectPreview(project)` (görsel yoksa `null`), `getProjectSourceBadge(project)` (`github`/`gitlab`/`private` → anahtar), `getProjectGallery(project)` (boşsa `[]`). |
| 4 | `src/services/repoMetadataService.ts` *(yeni, isteğe bağlı zenginleştirme)* | Yalnızca `source` değeri `github`/`gitlab` olan ve `githubUrl`/`gitlabUrl` ile **açıkça listelenmiş** herkese açık depolar için salt-okunur metadata (stars, `pushed_at`, `language`, `description`). Sunucu tarafında, önbellekli (`revalidate`), `AbortSignal` timeout'lu; **hiçbir hata fırlatmaz**, her durumda yerel kayda düşer; istemci bileşenine asla taşınmaz. Vitrine proje eklemez/silmez. UNK-2 kararına göre build-time veya sunucu-önbellekli. |

### 1.2 Örnek Varlıklar (public)
| # | Dosya | Değişiklik |
|---|---|---|
| 5 | `public/projects/README.md` | Varlık sözleşmesi: dosya adlandırma, önerilen boyut/oran (16:10, örn. 1280×800), `alt` beklentisi, gerçek ekran görüntüsüyle değiştirme adımları, palet token referansları. |
| 6 | `public/projects/<slug>-preview.svg` (her vitrin projesi için 1 adet) | Keten `#F4EFE6` / kumtaşı `#EAE1D2` / espresso `#1C1613` / kına `#C8532B` / kehribar `#D88934` kullanan temiz editoryal yer tutucular; ince kılcal çerçeve, tipografik kompozisyon, **gradyan-mor/mavi yok, saf beyaz/siyah yok**. `aria`/metin içermez (görsel `alt` ile tanımlanır). |
| 7 | `public/projects/<slug>-01.svg`, `-02.svg` *(isteğe bağlı, en az 1 projede galeri örneği)* | `gallery` alanının çalıştığını gösteren örnek galeri yuvaları. |

### 1.3 Uygulama (src)
| # | Dosya | Değişiklik |
|---|---|---|
| 8 | `src/components/ProjectPreview.tsx` *(yeni)* | Küçük, grounded 16:10 önizleme çerçevesi: `next/image` (yerel `public` kaynağı, sabit `width`/`height`, `sizes`) + anlamlı `alt`; görsel yoksa veya yüklenemezse (`onError`) **tipografik geri dönüş** (baş harfler / başlık + disiplin, keten zemin). Çerçeve hover'da hareket etmez (tek etkileşimli varlık ilkesi); `rounded-sm`/`rounded-md`, `border-hairline`. |
| 9 | `src/components/ProjectSourceBadge.tsx` *(yeni)* | `GitHub` / `GitLab` / `Private` rozeti (ikon + kısa metin, `font-mono text-[11px]`, AA kontrast); `Private` için kilit/gizli işareti, NDA ifadesi. |
| 10 | `src/components/CuratedWorks.tsx` | Her satıra `ProjectPreview` (kompakt, örn. `w-32 sm:w-40` 16:10) + `ProjectSourceBadge` eklenir; mevcut indeks numarası, başlık, tagline, dil rozeti, metrik, disiplin, repo ve vaka linkleri **korunur**. `project.source === "gitlab"` dallanması `ProjectSourceBadge`'e taşınır. Mobilde önizleme başlık altında tam genişlik; dokunma hedefleri ≥44px; `mousemove`/uçan hover kartı **yok**. |
| 11 | `src/app/works/[slug]/page.tsx` | Başlık/hero bölümünün altına belirgin **hero önizleme çerçevesi** (`ProjectPreview` `size="hero"`, `priority`); `gallery` tanımlıysa "Ekran Görüntüleri" galeri ızgarası (boşsa hiç render edilmez). `generateMetadata` içindeki OG görseli, `previewImage` varsa onu kullanır (yoksa mevcut monogram). Künye tablosuna kaynak rozeti eklenir. Vaka içeriği (challenge/solution/impact/deliverables) değişmez. |
| 12 | `src/app/globals.css` | Yalnızca gerekli ise önizleme çerçevesi için küçük yardımcı sınıf; mümkünse Tailwind sınıflarıyla çözülür (değişiklik beklenmiyor). |

### 1.4 i18n
| # | Dosya | Değişiklik |
|---|---|---|
| 13 | `src/types/i18n.ts` | `curatedWorks` altına yeni anahtarlar: `sourceGithub`, `sourceGitlab`, `sourcePrivate`, `previewLabel`, `previewFallback`, `galleryTitle`, `galleryEmptyHidden`(kullanılmıyorsa eklenmez); `projectDetail`/yeni `works` bloğu gerekiyorsa üç sözlükle birlikte tanımlanır. |
| 14 | `src/locales/tr.json` | #13 ile birebir aynı anahtar kümesi (TR metinler). |
| 15 | `src/locales/en.json` | #13 ile birebir aynı anahtar kümesi. |
| 16 | `src/locales/ku.json` | #13 ile birebir aynı anahtar kümesi (otantik Kürtçe terimler; `tests/unit/i18n.test.ts` eşitlik iddiası). |

## 2. Test / E2E Güncellemeleri
| # | Dosya | Değişiklik |
|---|---|---|
| 1 | `tests/unit/projects.test.ts` | **Güncellenir:** "tüm projeler GitHub'a ait" iddiası küratörlü sözleşmeye çevrilir — her proje `source` taşır, `github`/`gitlab` kayıtlarda ilgili URL zorunludur, `private` kayıtlarda URL **bulunmaz**; `previewImage` tanımlıysa `/projects/` ile başlar ve dosya `public/` altında gerçekten vardır. |
| 2 | `tests/unit/projects-detail.test.ts` | Korunur; `gallery` tanımlıysa her yolun `/projects/` altında var olduğu ve `previewAlt`'ın boş olmadığı eklenir. |
| 3 | `tests/unit/project-preview.test.ts` *(yeni)* | `ProjectPreview`: görsel varken `alt` dolu, görsel yokken tipografik geri dönüş; `ProjectSourceBadge` üç kaynak için doğru etiket. |
| 4 | `tests/unit/repo-metadata.test.ts` *(yeni, UNK-2'ye bağlı)* | Zenginleştirme: yalnızca listelenmiş herkese açık depolar; hata/timeout → yerel veri; ağ yokken davranış değişmez; vitrine proje eklemez. |
| 5 | `tests/unit/i18n.test.ts` | Yeni `curatedWorks` anahtarlarının TR/EN/KU eşitliği doğrulanır. |
| 6 | `tests/unit/ai-slop-purge.test.ts` | `public/projects/*` örnek varlıkları mor-mavi gradyan / `#FFFFFF` / `#000000` için taranır; mevcut Sparkles denetimi korunur. |
| 7 | `tests/e2e/home.spec.ts` | `#curated-works` içinde her satırda önizleme çerçevesi görünür, `boundingBox().width > 0 && height > 0`; `getByAltText` ile erişilebilir; kaynak rozeti görünür; mevcut bölüm görünürlük testleri korunur. |
| 8 | `tests/e2e/works-detail.spec.ts` *(yeni veya mevcut e2e'ye ek)* | Bir `/works/[slug]` sayfasında hero önizleme görünür; galeri tanımlı projede galeri bloğu, tanımsızda yok; konsolda 404/kırık görsel yok. |

## 3. Uygulama Sırası
1. Dal hazır: `feature/0033-curated-project-previews` (main'den açıldı).
2. `src/types/project.ts` alan genişletme + `src/data/projects.ts` drop-in şablonu ve kılavuz yorumu.
3. `public/projects/` örnek varlıklar + `README.md` (palet, adlandırma, değiştirme adımları).
4. `ProjectPreview` + `ProjectSourceBadge` bileşenleri (izole, küçük).
5. `projectService.ts` yardımcıları; ardından `CuratedWorks.tsx` satır önizlemesi ve `/works/[slug]/page.tsx` hero + galeri.
6. i18n: `types/i18n.ts` + üç sözlük **tek commit'te**.
7. İsteğe bağlı `repoMetadataService.ts` (UNK-2 onayına bağlı; onaylanmazsa atlanır ve AC-6 yerel-veri-only olarak karşılanır).
8. Test güncellemeleri (2. bölüm) ve `docs/PROJECT-MAP.md` yeniden üretimi.

## 4. Doğrulama (Kanıt Kapısı)
```bash
npx tsc --noEmit                 # tip kapısı
npx biome check .                # lint kapısı
npx vitest run                   # birim testleri
bash scripts/check               # 5 kapılı tam zincir (Typecheck, Lint, Test, Unknowns, Drift)
npx playwright test              # headless Chromium e2e + görsel hakikat
```
Hedefli görsel doğrulama (JSDOM testi tek başına kanıt değildir):
- `/` üzerinde `#curated-works`: kompakt 16:10 önizleme çerçeveleri + kaynak rozetleri; kırık görsel yok.
- Bir `/works/[slug]` sayfasında hero önizleme ve (tanımlıysa) galeri.
- Eksik görsel senaryosu: bir kaydın `previewImage`'ı geçici olarak kaldırılıp tipografik geri dönüşün göründüğü doğrulanır (sonra geri alınır).
- Mobil viewport (390×844): önizleme tam genişlik, dokunma hedefi ≥44px, yatay taşma yok.
- `grep -rn "api.github.com\|gitlab.com/api" src/` → yalnızca `repoMetadataService.ts` içinde ve yalnızca açıkça listelenmiş depolar için.

## 5. Riskler ve Geri Alma
- **Mevcut test sözleşmesi:** `tests/unit/projects.test.ts` bugün tüm projeleri GitHub'a zorunlu kılıyor; küratörlü GitLab/Private kayıtlar eklenirse test #1 ile birlikte güncellenmezse kırılır → veri ve test **aynı commit'te** değişir.
- **i18n anahtar eşitliği:** Üç sözlükten biri eksik kalırsa `tests/unit/i18n.test.ts` kırılır → sözlükler tek commit'te.
- **`generateStaticParams` + ağ:** `/works/[slug]` statik üretiliyor; zenginleştirme build-time ise ağ hatası build'i **düşürmemeli** (her zaman yerel geri dönüş).
- **Görsel boyut/CLS:** Önizleme çerçevesi sabit oranlı (16:10) ve sabit `width`/`height` ile CLS üretmez; `priority` yalnızca detay sayfası hero'sunda.
- **Anti-slop:** Örnek varlıklar mor-mavi gradyan/saf beyaz-siyah içermez; `ai-slop-purge` testi bunu kapıya bağlar.
- **Geri alma:** Tüm değişiklik tek dalda; veri/tip/varlık/bileşen adımları ayrı commit'lerde → `git revert` ile kademeli geri alınabilir. `public/projects/` yalnızca ek dosyalardan oluşur (silme yok).
