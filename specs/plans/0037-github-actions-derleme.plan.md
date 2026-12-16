# Plan — Spec 0037

## Akış
`main`'e push → GitHub: `scripts/check` → imaj → imajı çalıştır → Playwright → SSH ile gönder →
sunucu betiği: etiketi denetle, yükle, servisi güncelle, doğrula (olmazsa geri al).

## Depodaki dosyalar
| Dosya | Değişiklik |
|---|---|
| `Dockerfile` (yeni) | `node:24-slim`, çok aşamalı, `npm ci`, root olmayan kullanıcı. `CMD` içinde `PORT=3042` sabitlenir, çünkü servisteki `PORT=3000` imajdaki `ENV` değerini ezer. `.next/cache` yazılabilir olur |
| `.dockerignore` (yeni) | `node_modules`, `.next`, `.git`, `.env*`, belgeler ve testler dışarıda kalır |
| `next.config.ts` | Yalnız `OUTPUT_STANDALONE=true` iken `output: "standalone"`; yerel kullanım değişmez |
| `playwright.config.ts` | `BASE_URL` verilmişse geliştirme sunucusu başlatılmaz |
| `.github/workflows/deploy.yml` (yeni) | Yukarıdaki akış. Tetik: `main` push ve elle. `contents: read`, aynı anda tek yayın, eylemler commit SHA'sına sabit |
| `scripts/deploy/partridge-deploy.sh` (yeni) | Sunucu betiğinin kaynağı |
| `docs/guides/yayin.md` (yeni) | Yayın, geri alma ve "Dokploy'da Deploy'a basma" notu |

## Sunucu ve GitHub ayarları
| Yer | Değişiklik |
|---|---|
| `/opt/partridge/deploy-image.sh` | Betiğin kurulumu |
| `authorized_keys` | Bir satır eklenir: `command="/opt/partridge/deploy-image.sh",restrict`. Önce dosya yedeklenir, mevcut satırlara dokunulmaz |
| GitHub gizli değerleri | `VDS_DEPLOY_KEY` (yeni anahtar), `VDS_KNOWN_HOSTS`, `VDS_HOST`, `VDS_PORT` |
| GitHub değişkeni | `DEPLOY_ENABLED`; ilk yayın doğrulanana kadar tanımlanmaz |

## Sunucu betiğinin kuralları
1. Komut yalnız 40 haneli commit SHA'sı olabilir.
2. Paket diske alınır, boyutu sınırlanır, `manifest.json` içindeki etiketler yüklemeden önce denetlenir. `docker load` paketteki her etiketi kabul ettiği için bu yapılmazsa portfolyo anahtarı `sirinler-app` imajını ezebilir.
3. Servis güncellenir; çalışan imaj ve HTTP yanıtı doğrulanır, olmazsa önceki imaja dönülür.
4. Yalnız `partridge-app` imajlarının eskileri silinir, son üçü kalır.

## Sıra
1. Depo dosyaları işçi ajana yazdırılır; bu bilgisayarda derleme ve tarayıcı testi koşulmaz.
2. Bağımsız inceleme; bulgular kapatılır.
3. **Onay kapısı A:** sunucu betiği ve anahtar kurulur. Kabuk açma, yanlış SHA ve yabancı etiket denemelerinin reddedildiği gösterilir.
4. **Onay kapısı B:** dal `main`'e birleşir ve gönderilir. `DEPLOY_ENABLED` olmadığı için yalnız derleme ve test koşar.
5. Yeşilse eski imaj `partridge-app:yedek-oncesi` olarak etiketlenir, ilk yayın elle başlatılır. AC-6 ve AC-7 ölçülür.
6. Geçerse `DEPLOY_ENABLED=true` yapılır; sonraki push'lar kendiliğinden yayınlanır.

## Riskler
| Risk | Önlem |
|---|---|
| Node 18 → 24 ve pnpm → npm geçişi farklı davranabilir | Testler yayınlanacak imaja karşı koşar |
| Eski ve yeni sürüm kısa süre birlikte çalışır | Sınır 512 MB, boş bellek 1,9 GB |
| GitHub hesabı ele geçerse kötü imaj yayınlanabilir | Anahtar tek betiğe, betik tek servise bağlı. Yönetici hesabında iki adımlı doğrulama gerekir; açık olup olmadığı doğrulanmadı |
| Dokploy'da "Deploy"a basmak sunucuda yeniden derler | Rehbere yazılır; otomatik yayın kapalı |

## Geri dönüş
`docker service update --image partridge-app:yedek-oncesi partridge-partridge-r7onf0`.
Hattı durdurmak için `DEPLOY_ENABLED` silinir; erişimi kesmek için `authorized_keys` satırı kaldırılır.
