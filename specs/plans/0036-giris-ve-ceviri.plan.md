# Plan — Spec 0036

| Dosya | Değişiklik |
|---|---|
| `src/types/project.ts`, `src/data/projects.ts` | `tagline`, `description`, `discipline` üç dilli metin olur |
| `src/locales/*.json`, `src/types/i18n.ts` | Giriş metni, `projectDetail` etiketleri |
| `src/components/ProjectDetailView.tsx` (yeni), `src/app/works/[slug]/page.tsx` | Mevcut işaretleme aynen istemci bileşenine taşınır; sayfa metadata ve veri seçimini yapar |
| `src/app/works/[slug]/not-found.tsx`, `src/components/{CuratedWorks,ProjectPreview}.tsx` | Aktif dilin metnini kullanır |
| `tests/*` | Dil ve içerik beklentileri |

Sıra: içerik ve çeviri → tıklama incelemesi → bağımsız inceleme → dala birleştirme.
Geri dönüş: commit'leri geri almak yeterlidir.
