# Spec 0037 — Derlemenin GitHub Actions'a Taşınması

## Metadata
- **Durum:** `Approved (Kullanıcı onayladı, 2026-12-16)`
- **Risk Seviyesi:** `HIGH` (canlı yayın ve sunucu anahtarı)
- **Yazar:** Abdullah Keklik & AI
- **Tarih:** 2026-12-16
- **Yüzey(ler):** Yayın hattı; sayfa içeriği ve tasarımı değişmez

## 1. Problem
Portfolyo, 3,9 GB bellekli ortak sunucuda derleniyor. 2026-12-16'da `24f2bf8` derlenirken
bellek sıkıştı, Swarm servisleri yeniden başladı ve Şirinler dahil siteler birkaç dakika
kapandı. Derleme iptal oldu; canlıda eski sürüm çalışıyor.
Dokploy'daki otomatik yayın aynı gün kapatıldı.

## 2. Kapsam
### İçinde
1. Derleme ve testler GitHub Actions'ta koşar; sunucu yalnız hazır imajı çalıştırır.
2. Portfolyoya özel, tek komuta kısıtlı bir yayın anahtarı ve sunucu betiği.
3. Başarısız yayında önceki sürüme kendiliğinden dönüş.
4. `24f2bf8` içeriğinin bu yolla yayına alınması.

### Dışında
- Sayfa içeriği, tasarım, animasyon, alan adları.
- Rehabis tanıtım, Kreş Yanımda ve Dermek'in taşınması (ayrı iş).
- Şirinler'in yayın betiği, anahtarı ve servisleri.
- 3000 portu, yedekler, sunucu güncellemesi.

## 3. Kabul Kriterleri
- [ ] AC-1: `main`'e push, sunucuda derleme başlatmaz.
- [ ] AC-2: `scripts/check` veya tarayıcı testleri düşerse yayın yapılmaz. Tarayıcı testleri yayınlanacak imajın kendisine karşı koşar.
- [ ] AC-3: Yayın anahtarı sunucuda yalnız portfolyo betiğini çalıştırır; kabuk açamaz.
- [ ] AC-4: Betik, `partridge-app:<commit>` dışında etiket taşıyan paketi yüklemeden reddeder.
- [ ] AC-5: Yeni sürüm açılmazsa servis önceki imaja döner ve iş akışı kırmızı olur.
- [ ] AC-6: Yayından sonra dört alan adı 200 döner ve ana sayfada "Kreş Yanımda" görünür.
- [ ] AC-7: Yayın sırasında Şirinler 200 dönmeye devam eder; diğer servislerin hepsi 1/1 kalır.
- [ ] AC-8: Depoda ve iş akışı günlüğünde gizli anahtar yoktur.

## 4. Doğrulanmış Bilgiler (2026-12-16)
- Depo herkese açık. Standart GitHub makineleri açık depolarda ücretsizdir.
- Servis: `partridge-partridge-r7onf0`, sınır 512 MB, o anki kullanım 230 MB, güncelleme `start-first`.
- Sunucuda 1,9 GB kullanılabilir bellek ve 18 GB boş disk var.
- Servis ortamında `PORT=3000`, Traefik yönlendirmesi ise 3042. Bugün `next start -p 3042` bunu eziyor.
- Canlı Node 18.20.5, yerel Node 24.16.0. `package-lock.json`, `npm ci` ile uyumlu.
- Canlı imaj 1,59 GB.
- `main` dalında koruma yok; depoda tek yönetici var.
