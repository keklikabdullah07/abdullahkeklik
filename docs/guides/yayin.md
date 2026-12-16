# Yayin Kilavuzu

Bu proje, `main` dalina kod pushlandiginda **GitHub Actions** tarafindan
derlenip yayinlanir. Sunucuda `docker build` calistirilmaz.

## Nasil yayin olur?

1. Kod `main` dalina pushlanir (`docs/**`, `specs/**`, `*.md` degisiklikleri
   tetiklemez).
2. `deploy` is akisi: `npm ci` -> `bash scripts/check` -> imaj derleme
   (`partridge-app:<sha>`, `runner` katmani) -> saglik kontrolu -> Playwright
   testleri.
3. Otomatik yayin aciksa (`DEPLOY_ENABLED` = `true`) imaj VDS'e SSH ile
   aktarilir; servis `partridge-partridge-r7onf0` yeni imajla guncellenir.

## Tek seferlik yayin nasil baslatilir?

Depoda **Actions > deploy > Run workflow** yolunu izleyin, `main` dalini secin
ve calistirin. Bu calistirma her zaman yayin yapar.

## Otomatik yayin nasil durdurulur?

**Settings > Secrets and variables > Actions > Variables** bolumundeki
`DEPLOY_ENABLED` degiskenini **silin**. Boylece push'lar yalnizca derleme ve
test yapar, VDS'e gondermez.

## Geri alma nasil yapilir?

Sunucuda calistirin:

```bash
docker service update --image partridge-app:<onceki-sha> partridge-partridge-r7onf0
```

`<onceki-sha>` degerini onceki yayinin surumunden (Actions ekranindaki commit
SHA'sindan) alin.

## Dokploy'da Deploy dugmesine basmayin

Dokploy panelindeki **Deploy** dugmesi sunucuda imaji yeniden derler ve
GitHub Actions'in urettigi imajin uzerine yazar; yayin yalnizca Actions uzerinden yapilir.

## Sunucu betigi nerede durur?

- Sunucuda: `/opt/partridge/deploy-image.sh`
- Kaynak (bu depoda): `scripts/deploy/partridge-deploy.sh`

Bu betik degistiginde **elle** kopyalanir; Actions otomatik olarak aktarmaz.
Sunucudaki kopyayi guncellemeden kaynakta yapilan degisiklik yayinda
kullanilmaz.