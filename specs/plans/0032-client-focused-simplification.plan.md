# Implementation Plan — Spec 0032 (Müşteri Odaklı Sadeleştirme, Faz 1)

> Bu plan **Spec 0032 onaylandıktan sonra** uygulanır. Uygulama `src/`, `tests/` ve `public/` dosyalarına dokunur; bu plan dokümanı tek başına kod değişikliği içermez.
> Risk: **STANDARD**. Dal: `feature/0032-client-focused-simplification`.

## 1. Silinecek Dosyalar (13 kesin + 2 türev ölü kod)

### 1.1 Kesin silinecekler (RULED)
| # | Dosya | Gerekçe |
|---|---|---|
| 1 | `src/components/EditorialPreloader.tsx` | 1.6 sn açılış kilidi; anında yükleme hedefi |
| 2 | `src/components/CommandPalette.tsx` | ⌘K paleti müşteri yüzeyinde değer üretmiyor |
| 3 | `src/components/CraftLab.tsx` | Deney alanı; müşteri odaklı 4 bölüm dışında |
| 4 | `src/components/ArchitectureDiagram.tsx` | Diyagram bölümü kapsam dışı |
| 5 | `src/data/architectureBlueprint.ts` | Yalnızca #4 tarafından kullanılıyor |
| 6 | `src/components/ArsenalTechRadar.tsx` | Radar bölümü kapsam dışı |
| 7 | `src/data/techRadar.ts` | Yalnızca #6 tarafından kullanılıyor |
| 8 | `src/components/FieldNotes.tsx` | Makale bölümü kapsam dışı |
| 9 | `src/data/fieldNotes.ts` | Yalnızca #8 tarafından kullanılıyor |
| 10 | `src/components/TypographicManifesto.tsx` | İçeriği `EditorialBio`'ya katılıyor |
| 11 | `src/components/EditorialDirectoryModal.tsx` | Tam ekran dizin perdesi; yerine hafif mobil menü |
| 12 | `src/components/ChukarLogo.tsx` | Hiçbir yerden import edilmiyor (ölü kod) |
| 13 | `src/components/InteractiveMedallion.tsx` | Hiçbir yerden import edilmiyor (ölü kod; hero `HeroMedallionVideo` kullanıyor) |

### 1.2 Türev ölü kod (UNK-1 / UNK-2 onayına bağlı)
| # | Dosya | Gerekçe |
|---|---|---|
| 14 | `src/components/ProjectHoverPreview.tsx` | `CuratedWorks` hover kartı kaldırılınca tek tüketicisi kaybolur |
| 15 | `src/hooks/useLocalTime.ts` | `Header` yerel saati kaldırınca tek tüketicisi kaybolur |

> Not: `public/` altında hiçbir dosya silinmez (`avatar.webp`, `logo-monogram*.png`, madalyon videosu `hero-medallion` testi tarafından hâlâ doğrulanıyor).

## 2. Değiştirilecek Dosyalar (11 kaynak + 3 sözlük tipi)

### 2.1 Uygulama (src)
1. `src/app/layout.tsx` — `EditorialPreloader` import'unu ve `<EditorialPreloader />` kullanımını kaldır; `LanguageProvider` + `SmoothScrollProvider` + skip-link + JSON-LD korunur.
2. `src/app/page.tsx` — Yalnızca `Header`, `EditorialHero`, `CuratedWorks`, `EditorialBio`, `GrandFinaleContact`; `ArchitectureDiagram`, `TypographicManifesto`, `ArsenalTechRadar`, `CraftLab`, `FieldNotes` import ve kullanımları silinir.
3. `src/components/Header.tsx` — Logo/ad kilidi + 3 nav linki (`#curated-works`, `#about`, `#contact`) + `LanguageSwitcher`; `useLocalTime`, koordinat/lokasyon/yerel saat bloğu, "open to work" rozeti, ⌘K butonu ve global `keydown` dinleyicisi, `EditorialDirectoryModal` ve `CommandPalette` kullanımı kaldırılır; mobil için hafif menü aç/kapa (ARIA + ESC) eklenir.
4. `src/components/CuratedWorks.tsx` — `ProjectHoverPreview` kullanımı, `activeProject` state'i, `mousePosition` state'i ve global `mousemove` `useEffect`'i kaldırılır; proje listesi, filtre çubuğu, `/works/[slug]` linkleri ve harici repo butonları korunur.
5. `src/components/EditorialBio.tsx` — Tek "About & Expertise" bölümü: `TypographicManifesto` disiplin/stack özetini (4 disiplin → özlü özet) buraya taşı; çok katmanlı tekrar eden blokları sadeleştir; kod içi Türkçe `principles` / `milestones` metinleri `src/locales/*.json` anahtarlarına taşınır. **Kısıt:** bileşen `id="about"` taşıyan tek bir `<section>` döndürmeye devam etmeli (`tests/unit/editorial-bio.test.ts` doğrudan çağırıp `vnode.type === "section"` / `vnode.props.id === "about"` doğruluyor).
6. `src/components/GrandFinaleContact.tsx` — Birincil kanallardan Telegram ve Instagram butonları kaldırılır; WhatsApp + E-posta birincil kalır; footer ağ linkleri GitHub + LinkedIn olarak sadeleşir; `CommissionInquiryForm` ve beyaz AK monogramı korunur.
7. `src/components/CommissionInquiryForm.tsx` — Gönderim şablonundaki `https://abdullahkeklik.com` → `https://abdullahkeklik.dev`; WhatsApp + E-posta çift aksiyonu korunur.

### 2.2 i18n
8. `src/types/i18n.ts` — Silinen bölümlerin tipleri kaldırılır: `directoryModal`, `commandPalette`, `techRadar`, `craftLab`, `architectureDiagram`, `fieldNotes`, `manifesto`; `header` içinden `directory`, `openToWork`, `localTime`, `location` (kullanılmıyorsa) çıkarılır; `bio` altına manifesto özetinden gelen yeni anahtarlar eklenir.
9. `src/locales/tr.json` — Aynı anahtar kümesi silinir + `bio` yeni anahtarları (disiplin/stack özeti) eklenir.
10. `src/locales/en.json` — #9 ile birebir aynı anahtar kümesi (TR/EN/KU eşitliği `tests/unit/i18n.test.ts` tarafından zorunlu).
11. `src/locales/ku.json` — #9 ile birebir aynı anahtar kümesi.

### 2.3 Kontrol edilecek, değişiklik beklenmeyen
- `src/app/globals.css` — preloader/dizin perdesine özel kural taraması yapıldı; eşleşme yok. Yine de uygulama sırasında `grep -ri "preloader\|directory" src/app/globals.css` ile doğrulanacak.
- `src/components/SmoothScrollProvider.tsx` — Değişiklik yok; 4 bölümle çapa kaydırma Playwright ile doğrulanacak.
- `src/app/works/[slug]/page.tsx` — Değişiklik yok (kapsam dışı).

## 3. Test / E2E Güncellemeleri

### 3.1 Silinecek testler (7)
| # | Dosya | Neden |
|---|---|---|
| 1 | `tests/unit/preloader.test.ts` | `EditorialPreloader` import ediyor + `layout.tsx` içinde kullanımını zorunlu tutuyor |
| 2 | `tests/unit/command-palette.test.ts` | `CommandPalette` import ediyor; `Header` içinde ⌘K tetikleyicisini zorunlu tutuyor |
| 3 | `tests/unit/craft-lab.test.ts` | `CraftLab` import ediyor + `page.tsx` içinde kullanımını zorunlu tutuyor |
| 4 | `tests/unit/architecture-diagram.test.ts` | `ArchitectureDiagram` + `ARCHITECTURE_NODES` import ediyor |
| 5 | `tests/unit/tech-radar.test.ts` | `ArsenalTechRadar` + `TECH_RADAR_DATA` + `techRadar` i18n anahtarlarını zorunlu tutuyor |
| 6 | `tests/unit/field-notes.test.ts` | `FieldNotes` + `FIELD_NOTES_DATA` + `fieldNotes` i18n + `CommandPalette` içinde `#field-notes` bağlantısını zorunlu tutuyor |
| 7 | `tests/unit/medallion.test.ts` | Silinecek `InteractiveMedallion` bileşenini import ediyor |

### 3.2 Güncellenecek testler (6 + 1 e2e)
1. `tests/unit/ai-slop-purge.test.ts` — `EditorialPreloader.tsx`, `TypographicManifesto.tsx`, `ArsenalTechRadar.tsx` dosya yollarına okuma yapıyor; bu bloklar kaldırılır, kalan dosyalar (`CuratedWorks`, `works/[slug]/page.tsx`, `EditorialBio`) için Sparkles denetimi ve `src` geneli tarama korunur.
2. `tests/unit/senior-fullstack-refactor.test.ts` — `componentsToCheck` listesinden silinen dosyalar (`TypographicManifesto`, `InteractiveMedallion`, `EditorialDirectoryModal`, `EditorialPreloader`) çıkarılır; `tr.manifesto.p1` / `en.bio.title1` vb. sözlük iddiaları yeni `bio` anahtarlarına göre güncellenir; `Header` için "marka imza noktası" iddiası korunur.
3. `tests/unit/header.test.ts` — `aria-label="Editoryal dizini aç"` iddiası kaldırılır; yerine 3 nav linki + `LanguageSwitcher` + logo kilidi iddiaları eklenir; ⌘K/dizin referansı bulunmadığı doğrulanır.
4. `tests/unit/i18n.test.ts` — `directoryModal` anahtar iddiaları ve `header.openToWork` / `header.directory` iddiaları kaldırılır; TR/EN/KU üst düzey anahtar eşitliği ve Kürtçe otantik terim iddiaları korunur; `bio` yeni anahtarları için varlık kontrolü eklenir.
5. `tests/unit/contact-inquiry.test.ts` — `CommandPalette` dosyasına bakan "WhatsApp, Telegram ve Instagram bağlantıları" testi kaldırılır; kanal iddiaları `GrandFinaleContact` üzerinden WhatsApp + E-posta olarak güncellenir; `abdullahkeklik.dev` doğrulaması eklenir.
6. `tests/unit/editorial-bio.test.ts` — Korunur; `EditorialBio()` çağrısının `section` / `id="about"` döndürme sözleşmesi uygulama tarafında bozulmamalıdır (gerekirse test yalnızca yeni `bio` anahtarlarını da doğrulayacak şekilde genişletilir).
7. `tests/e2e/home.spec.ts` — Mevcut `#curated-works` / `#about` / `#contact` görünürlük testi korunur; ek olarak: preloader olmadığının doğrulanması, 4 bölüm dışında bölüm kalmadığının kontrolü, `getByLabel` ile form alanlarının erişilebilirliği ve `boundingBox() > 0` ölçümü eklenir.

## 4. Uygulama Sırası
1. Dal hazır: `feature/0032-client-focused-simplification` (main'den açıldı).
2. `page.tsx` + `layout.tsx` içinden bölüm/preloader bağlantılarını sök; silinecek bileşen dosyalarını kaldır.
3. `Header.tsx` sadeleştirme + mobil menü; `useLocalTime` / `EditorialDirectoryModal` / `CommandPalette` bağlantılarını kes.
4. `CuratedWorks` hover kartı ve `mousemove` temizliği (+ `ProjectHoverPreview` silme kararı).
5. `EditorialBio` birleştirme + i18n taşıma; `types/i18n.ts` ve üç sözlüğün eşzamanlı güncellenmesi.
6. `GrandFinaleContact` + `CommissionInquiryForm` kanal ve alan adı düzeltmesi.
7. Test temizliği/güncellemesi (3.1 ve 3.2).
8. `docs/PROJECT-MAP.md` yeniden üretimi (`npx tsx scripts/generate-project-map.ts` mevcutsa) ve `docs/UNKNOWNS.md` güncellemesi.

## 5. Doğrulama (Kanıt Kapısı)
```bash
npx tsc --noEmit                 # tip kapısı
npx biome check .                # lint kapısı
npx vitest run                   # birim testleri
bash scripts/check               # 5 kapılı tam zincir (Typecheck, Lint, Test, Unknowns, Drift)
npx playwright test              # headless Chromium e2e + görsel hakikat
```
Ek hedefli görsel doğrulama (elle veya Playwright ile):
- `/` üzerinde 4 bölümün ekran görüntüsü; preloader/perde kalıntısı olmadığının teyidi.
- `#contact` üzerinde WhatsApp + E-posta birincil butonları, form alanları ve footer GitHub/LinkedIn linkleri.
- Mobil viewport (390×844): hafif menü aç/kapa ve dokunma hedefi ölçüleri.
- `grep -rn "abdullahkeklik.com" src/` → sıfır eşleşme.
- `grep -rn "EditorialPreloader\|CommandPalette\|CraftLab\|ArchitectureDiagram\|ArsenalTechRadar\|FieldNotes\|TypographicManifesto\|EditorialDirectoryModal\|ChukarLogo\|InteractiveMedallion" src/ tests/` → sıfır eşleşme.

## 6. Riskler ve Geri Alma
- **i18n anahtar eşitliği:** Üç sözlükten biri eksik kalırsa `tests/unit/i18n.test.ts` kırılır → sözlükler tek commit'te birlikte güncellenir.
- **`EditorialBio` test sözleşmesi:** Bileşen `section#about` döndürmeyi bırakırsa `editorial-bio.test.ts` kırılır → yapısal kısıt olarak korunur.
- **ADR/drift kapısı:** `scripts/check-adr-drift.ts` silinen dosyaları yalnızca uyarı olarak raporlar; yine de ilgili ADR'lerde "Etkilenen Dosyalar" referansları gözden geçirilir.
- **Geri alma:** Tüm değişiklik tek dalda, dosya silmeleri tek commit'te → `git revert` ile bütünüyle geri alınabilir.
