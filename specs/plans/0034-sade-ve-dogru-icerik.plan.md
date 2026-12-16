# Plan — Spec 0034 (Sade ve Doğru İçerik)

> Spec onaylanmadan uygulanmaz. Dal: `feature/0034-sade-ve-dogru-icerik` (`developer` dalı bulunmadığı için `main`'den açıldı).

## Değişecek dosyalar
| Dosya | Değişiklik |
|---|---|
| `src/data/projects.ts` | Chukar silinir, 5 kayıt depolara göre yeniden yazılır |
| `src/types/project.ts`, `src/services/projectService.ts` | Kullanılmayan alanlar ve filtre mantığı silinir |
| `src/components/CuratedWorks.tsx` | Filtre çubuğu ve metrik kaldırılır |
| `src/app/works/[slug]/page.tsx` | İddia bölümleri ve metrik kaldırılır |
| `src/components/EditorialBio.tsx` | Kısa tanıtım + tek teknoloji listesi |
| `src/locales/{tr,en,ku}.json`, `src/types/i18n.ts` | Sade metinler, kullanılmayan anahtarların silinmesi |
| `src/app/layout.tsx` | Başlık, anahtar kelime, açıklama, JSON-LD |
| `public/projects/*.svg`, `public/projects/README.md` | Temsili görseller silinir, kılavuz güncellenir |
| `tests/unit/*`, `tests/e2e/*` | Eski metin/alan beklentileri güncellenir, AC-2 koruma testi eklenir |

## Sıra
1. Veri, tip ve servis → 2. Bileşenler ve metinler → 3. SEO → 4. Testler → 5. `scripts/check` + Playwright → 6. Bağımsız inceleme.

## Risk ve geri dönüş
- Eski `/works/chukar-engine` adresi 404 verir; kabul edilir.
- Veritabanı yok; geri dönüş için commit'i geri almak yeterlidir.
