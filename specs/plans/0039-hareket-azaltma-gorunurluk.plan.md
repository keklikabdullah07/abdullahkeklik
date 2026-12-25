# Plan — Spec 0039

## Akış
`RED` (kırmızı test) → `GREEN` (kaynak düzeltmesi) → `PROOF` (`scripts/check`, e2e,
`next build` + `next start`) → tek Conventional Commit.

## Depodaki dosyalar
| Dosya | Değişiklik |
|---|---|
| `specs/active/0039-hareket-azaltma-gorunurluk.md` (yeni) | Şartname ve kabul kriterleri |
| `specs/plans/0039-hareket-azaltma-gorunurluk.plan.md` (yeni) | Bu plan |
| `tests/e2e/reduced-motion.spec.ts` (yeni) | Etkin opaklık ölçümüyle iki uç mod testi |
| `src/components/MotionWrapper.tsx` | Düz `<div>` dönüşü kaldırılır; hareket azaltmada sıfır süreli `animate` kullanılır |
| `src/components/EditorialHero.tsx` | İlk geometri (y/scale) her iki modda sabit; yalnız süre/gecikme sıfırlanır (hidrasyon uyuşması) |
| `src/components/CuratedWorks.tsx` | Aynı nedenle kartların ilk `y` değeri sabitlenir |

## Sıra
1. Test yazılır ve hata ürettiği kanıtlanır (RED): hareket azaltmada opaklık 1 olmalı, olamıyor.
2. `MotionWrapper.tsx` düzeltilir (GREEN): daima `motion.div`; `shouldReduceMotion` halinde
   `animate={{ opacity: 1, y: 0 }}`, `transition={{ duration: 0 }}`, `whileInView`/`viewport` yok.
3. Hidrasyon uyuşmazlığı için `EditorialHero`/`CuratedWorks` ilk geometrisi mod bağımsız olur.
4. `scripts/check`, tüm e2e testleri ve `next build` + `next start` altında e2e koşar (PROOF).
5. AC işaretleri kanıt sonrası işaretlenir ve tek commit atılır.

## Riskler
| Risk | Önlem |
|---|---|
| Hareket azaltma kapalıyken animasyon kaybolabilir | `whileInView`/`viewport`/`transition` aynen korunur; AC-2 testi ölçer |
| `toBeVisible()` opaklığı yok sayar | Etkin opaklık (el + ataşlar çarpımı) yardımcısı yazılır |
| İlk geometri sabitlenince azaltma modunda küçük konum sıçraması olur | Süre 0 olduğu için kare kayması görünmez; içerik anında görünür |

## Geri dönüş
`git revert` ile commit geri alınır; üç kaynak dosyası da birbirinden bağımsız olduğundan
çakışma riski düşüktür.
