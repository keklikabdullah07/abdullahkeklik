# Plan — Spec 0035 (Vitrinde Gerçek Ürünler)

| Dosya | Değişiklik |
|---|---|
| `public/projects/{rehabis,kresyanimda}-preview.webp`, `public/projects/README.md` | Tanıtım sitesi görüntüleri, kılavuz güncellemesi |
| `src/data/projects.ts` | İki kayıt |
| `src/locales/{tr,en,ku}.json` | `sourcePrivate`, `subtitle`, `liveLinkLabel` metinleri |
| `src/app/works/[slug]/page.tsx` | Yalnız buton metni |
| `src/components/ProjectSourceBadge.tsx`, `src/types/project.ts` | Yalnız yorumlardaki NDA ifadesi |
| `tests/unit/*`, `tests/e2e/*` | Beklentilerin güncellenmesi, link koruma testi |

Sıra: görseller → veri → metinler → testler → `scripts/check` + Playwright → bağımsız inceleme.
Geri dönüş: commit'i geri almak yeterlidir.
