# Spec 0032 — Müşteri Odaklı Sadeleştirme (Faz 1: Client-Focused Simplification)

## Metadata
- **Durum:** `Approved (Kullanıcı onayladı, 2026-12-06)`
- **Risk Seviyesi:** `STANDARD` (UI sadeleştirme + ölü kod temizliği; auth/DB/PII/ödeme yok)
- **Yazar:** Abdullah Keklik & AI Chief Architect
- **Tarih:** 2026-12-06
- **Mod:** EXPERIENCE & PERSUADE
- **Yüzey(ler):** Ana Sayfa (`/`), Global Chrome (Header + Layout), Footer/Contact
- **İlişkili Kararlar:** `DESIGN.md`, `AGENTS.md`, Spec 0031 (iletişim formu korunur), Faz 2 (GitHub/GitLab küçük önizlemeler) için zemin

## 1. Problem
Ana sayfa şu anda 9 bölüm ve ağır bir global chrome (1.6 sn'lik preloader kilidi, ⌘K komut paleti, tam ekran dizin perdesi, koordinat/yerel saat telemetrisi) taşıyor. Ziyaretçi (CTO, VP of Engineering, kurucu ortak, danışmanlık talep eden müşteri) için bu katmanlar değer üretmiyor; aksine ilk ekranı geciktiriyor, mesajı bulanıklaştırıyor ve "ne yapıyorsun / nasıl ulaşırım" sorularını 4 bölüm yerine 9 bölümde aratıyor. Ayrıca `TypographicManifesto` içeriği `EditorialBio` ile örtüşüyor, `EditorialBio` içinde hâlâ kod içine gömülü Türkçe metinler var (i18n sözleşmesi ihlali) ve iletişim formu gönderiminde yanlış alan adı (`abdullahkeklik.com`) geçiyor.

Hedef: **tek sayfa, dört bölüm, sıfır bekleme.** Müşterinin gördüğü yüzey sade, hızlı ve iletişime hazır olsun; Faz 2'de eklenecek küçük repo önizlemeleri için sakin bir liste zemini kalsın.

## 2. Kapsam

### İçinde (In Scope)
1. **Dört Bölümlü Ana Sayfa** — `page.tsx` yalnızca şu sırayı render eder:
   - `EditorialHero` (WebGL madalyon videosu **korunur**; kısa değer önerisi + 1–2 net CTA).
   - `CuratedWorks` (proje indeksi, filtreler, `/works/[slug]` ve repo linkleri **korunur**; global `mousemove` ile imleci izleyen uçan hover kartı **kaldırılır**).
   - `EditorialBio` → tek ve özlü "About & Expertise" bölümü: `TypographicManifesto`'nun çekirdek disiplin/stack özeti buraya katılır, çok katmanlı tekrar eden içerik sadeleşir, kod içine gömülü Türkçe metinler `src/locales/{tr,en,ku}.json`'a taşınır.
   - `GrandFinaleContact` → müşteri odaklı iletişim: kısa talep formu (`CommissionInquiryForm`) + birincil doğrudan kanallar (**WhatsApp**, **E-posta**) + footer'da sade GitHub/LinkedIn linkleri.
2. **Global Chrome Sadeleştirme:**
   - `EditorialPreloader` `layout.tsx`'ten çıkarılır ve dosyası silinir (anında yükleme, 1.6 sn kilit yok).
   - `CommandPalette` (⌘K) `layout.tsx`/`Header.tsx`'ten çıkarılır ve dosyası silinir.
   - `Header.tsx` sadeleşir: Logo/Ad + 3 temiz nav linki (`Works`, `About`, `Contact`) + TR/EN/KU dil seçici. Koordinat (`37°09'N`), yerel saat, "open to work" rozeti, ⌘K tetikleyicisi ve tam ekran `EditorialDirectoryModal` kaldırılır; mobil için yalnızca hafif bir menü aç/kapa (drawer) bırakılır.
3. **Ölü Dosya Temizliği:** `EditorialPreloader`, `CommandPalette`, `CraftLab`, `ArchitectureDiagram` + `architectureBlueprint.ts`, `ArsenalTechRadar` + `techRadar.ts`, `FieldNotes` + `fieldNotes.ts`, `TypographicManifesto`, `EditorialDirectoryModal`, `ChukarLogo`, `InteractiveMedallion` silinir; silinen bileşenlere ait i18n anahtarları, CSS ve testler temizlenir.
4. **Alan Adı Düzeltmesi:** `CommissionInquiryForm` gönderim şablonundaki `abdullahkeklik.com` → `abdullahkeklik.dev`.
5. **Kanıt Kapısı:** `./scripts/check` yeşil + Playwright ile hedefli görsel doğrulama (4 bölüm görünür, preloader yok, form çalışıyor).

### Dışında (Out of Scope)
- Faz 2: GitHub/GitLab küçük önizleme kartları, proje listesi zenginleştirme.
- `/works/[slug]` vaka sayfalarının içerik/mimari değişikliği (yalnızca kaldırılan bileşenlere bağlı ölü referans temizliği).
- Yeni bağımlılık, yeni animasyon koreografisi, tasarım token değişikliği, i18n'e yeni dil eklenmesi.
- `SmoothScrollProvider` mimarisi (yalnızca 4 bölümle çapa kaydırmanın çalıştığının doğrulanması).

## 3. Kabul Kriterleri (Acceptance Criteria)
- [ ] AC-1: `/` sayfası yalnızca `EditorialHero`, `CuratedWorks`, `EditorialBio`, `GrandFinaleContact` bölümlerini render eder; `page.tsx` içinde silinen bileşenlerden hiçbir import kalmaz.
- [ ] AC-2: Sayfa açılışında preloader/kilit yoktur; ilk boyama `EditorialPreloader` olmadan gerçekleşir ve `layout.tsx` preloader referansı içermez.
- [ ] AC-3: `Header` yalnızca logo/ad, `Works` / `About` / `Contact` linkleri ve TR/EN/KU dil seçicisini içerir; koordinat, yerel saat, "open to work" rozeti, ⌘K tetikleyicisi ve tam ekran dizin perdesi bulunmaz. Mobilde hafif menü aç/kapa çalışır ve klavye/ARIA erişilebilirliği korunur.
- [ ] AC-4: `CuratedWorks` proje indeksini, filtreleri, `/works/[slug]` ve harici repo linklerini korur; global `mousemove` dinleyicisi ve imleci izleyen uçan hover kartı yoktur.
- [ ] AC-5: `EditorialBio` tek "About & Expertise" bölümüdür (`id="about"`), manifesto disiplin/stack özetini içerir ve bileşen içinde kod gömülü Türkçe metin kalmaz — tüm metinler `src/locales/{tr,en,ku}.json`'dan gelir.
- [ ] AC-6: `GrandFinaleContact` birincil kanal olarak yalnızca WhatsApp ve E-posta sunar; Telegram ve Instagram birincil buton/dispatch gürültüsünden çıkarılmıştır, GitHub/LinkedIn sade footer linki olarak kalır. Gönderim şablonlarında `abdullahkeklik.dev` geçer, `abdullahkeklik.com` hiçbir yerde kalmaz.
- [ ] AC-7: Silinen bileşenlere ait hiçbir dosya, i18n anahtarı, CSS kuralı veya test kalmaz; `npx tsc --noEmit` ve `npx biome check .` temizdir, `./scripts/check` 5 kapıdan yeşil geçer.
- [ ] AC-8: Playwright (headless Chromium) ile doğrulanır: `#curated-works`, `#about`, `#contact` görünür ve `boundingBox() > 0`; H1 `ABDULLAH` / `KEKLİK` içerir; iletişim formu alanları erişilebilir (getByLabel) ve 4 bölüm dışında bölüm kalmadığı kanıtlanır.

## 4. Tasarım İlkeleri
- **Sakinlik > Gösteriş:** Kaldırılan her katman, müşterinin karar hızını artırmalıdır; yerine konan hiçbir şey yoktur.
- **Anti-AI-Slop:** Mor-mavi gradyan, saf beyaz/siyah zemin, yapay zeka ikonu yok; keten (`#FAF9F6`) ve derin obsidyen (`#090D16`) korunur.
- **Erişilebilirlik (WCAG AA):** Kaldırılan katmanların bıraktığı boşlukta klavye navigasyonu ve `focus-visible` halkası bozulmaz; dokunma hedefleri ≥ 32px (desktop) / 44px (mobil).
- **Reduced Motion:** `prefers-reduced-motion: reduce` altında kalan geçişler 0 süreye iner.
- **i18n Sözleşmesi:** TR/EN/KU sözlükleri aynı üst düzey anahtar kümesini korur; kullanılmayan anahtarlar üç sözlükten birlikte silinir.

## 5. Açık Sorular (ÇÖZÜLDÜ — Kullanıcı onayı, 2026-12-06)
- **UNK-1 — ÇÖZÜLDÜ:** `ProjectHoverPreview.tsx` **silinir** (13 kesin dosyaya ek olarak). Faz 2'de yeni önizleme bileşeni ayrı yazılır.
- **UNK-2 — ÇÖZÜLDÜ:** `src/hooks/useLocalTime.ts` **silinir** (türev ölü kod).
- **UNK-3 — ÇÖZÜLDÜ:** `Header` içinde **hafif mobil menü** (toggle + `aria-expanded` + `aria-controls` + ESC kapatma + 3 link + dil seçici).
- **UNK-4 — ÇÖZÜLDÜ:** `header.discipline` rozeti **korunur** (yalnızca `lg+` ekranlarda); koordinat, yerel saat, `openToWork`, ⌘K ve dizin perdesi kaldırılır.

## 6. Ek Onaylı Kararlar (Kullanıcı, 2026-12-06)
- `EditorialHero` WebGL madalyon videosu görsel imza olarak **korunur**; `EditorialPreloader` kaldırılır.
- `GrandFinaleContact`: kısa `CommissionInquiryForm` + birincil kanallar **WhatsApp** ve **E-posta**; Telegram ve Instagram birincil buton/dispatch'ten çıkarılır; GitHub/LinkedIn sade footer linki olarak kalır.
- TR / EN / KU i18n ve `/works/[slug]` detay sayfaları **korunur**.
