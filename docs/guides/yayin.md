# Yayin Kilavuzu

Bu proje, `main` dalina kod pushlandiginda **GitHub Actions** tarafindan
derlenip yayinlanir. Sunucuda `docker build` calistirilmaz.

## Nasil yayin olur?

1. Kod `main` dalina pushlanir (`docs/**`, `specs/**`, `*.md` degisiklikleri
   tetiklemez).
2. Is akisi iki isten bolunur: **build** isligi derler ve test eder
   (`npm ci` -> `bash scripts/check` -> imaj derleme `partridge-app:<sha>`,
   `runner` katmani -> saglik kontrolu -> Playwright testleri) ve imaji bir
   artifact olarak saklar; **deploy** isligi yalnizca yayin yapilacaksa
   calisir, artifact'i indirip VDS'e SSH ile aktarir (servis
   `partridge-partridge-r7onf0` yeni imajla guncellenir).
3. Otomatik yayin aciksa (`DEPLOY_ENABLED` = `true`) imaj VDS'e SSH ile
   aktarilir.

## Tek seferlik yayin nasil baslatilir?

Depoda **Actions > deploy > Run workflow** yolunu izleyin, `main` dalini secin
ve calistirin. Bu calistirma her zaman yayin yapar ve **yalnizca `main` dalinda**
gecerlidir; baska bir dal secilirse build isligi Turkce bir hata mesajiyla
durur ve hicbir sey yayinlanmaz.

Yayin gizli degerleri (`VDS_DEPLOY_KEY`, `VDS_KNOWN_HOSTS`, `VDS_HOST`,
`VDS_PORT`) GitHub'da **production** ortaminin (environment) secret'lari
olarak tutulur; yalnizca deploy isligindeki SSH adimi erisebilir, derleme
adimlari bu degerlere hicbir zaman erisemez.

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