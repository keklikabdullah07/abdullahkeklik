# Spec 0034 — Sade ve Doğru İçerik

## Metadata
- **Durum:** `Approved (Kullanıcı onayladı, 2026-12-15)`
- **Risk Seviyesi:** `STANDARD`
- **Yazar:** Abdullah Keklik & AI
- **Tarih:** 2026-12-15
- **Mod:** PERSUADE / READ
- **Yüzey(ler):** `/`, `/works/[slug]`, SEO metadata

## 1. Problem
Site, dayanağı olmayan teknoloji, metrik ve unvan iddiaları taşıyor. Herkese açık depolar 2026-12-15'te incelendi; proje anlatımları depolarla uyuşmuyor:

| Kayıt | Sitede | Depoda görülen |
|---|---|---|
| Chukar | Rust/WASM motoru, 250.000 olay/sn | Link 404; hesabın herkese açık depo listesinde yok |
| BloodSeal | .NET kriptografi kütüphanesi | Godot 4 / C# ile 2D karanlık fantastik idle RPG |
| KidsCare | Persantil/gelişim analitiği | Çok kiracılı kreş uygulaması (NestJS, Next.js, Expo, Prisma); depo adı artık `kresyanimda` |
| weCAN | WebSocket/CRDT işbirliği ağı | Paten eğitimi tanıtım sitesi + yönetim paneli (Next.js, Prisma, PostgreSQL) |
| Moi Special | Next.js lüks vitrin | Pastane/fırın uygulaması (Angular, .NET API, EF Core) |
| Ismail Portfoy | Varlık yönetimi paneli | Bir kişi için kişisel portfolyo sitesi + yönetim paneli (Next.js, MongoDB) |

## 2. Kapsam
### İçinde
1. Chukar kaydı ve görselleri kaldırılır.
2. Kalan 5 proje, yalnızca depoda görülenlerle kısa ve sade anlatılır. KidsCare linki yeni depo adına güncellenir.
3. `highlightMetric`, `challenge`, `solution`, `impact`, `deliverables` verisi silinir; detay sayfasında boş bölüm görünmez.
4. Temsili SVG önizlemeler kaldırılır; gerçek görsel gelene kadar mevcut tipografik yedek gösterilir. `previewImage` / `gallery` desteği korunur.
5. Hakkımda: kısa tanıtım + tek teknoloji listesi. "Dört disiplin", "prensipler" ve zaman çizelgesi kaldırılır.
6. Teknoloji listesi (depolarda kullanılanlar): TypeScript, React, Next.js, Node.js/NestJS, PostgreSQL, C#/.NET, Angular. Rust, WASM, Go, Kafka, kriptografi, dağıtık sistemler çıkar.
7. "Kıdemli", "Studio", "Awwwards", "Nippon Design Center", "Zero-GC", "60 FPS", "sıfır hata", "Q1-Q2 2026" ifadeleri üç dilden ve SEO/JSON-LD'den çıkar. Unvan: "Full-Stack Geliştirici".
8. "Sistem & Güvenlik / Web" filtresi kaldırılır (5 proje için gereksiz).

### Dışında
- Renk, yazı tipi, hero videosu, iletişim formunun işleyişi.
- Yeni projeler ve gerçek ekran görüntüleri (kullanıcı sonra verecek).
- Yeni bağımlılık; main'e birleştirme ve yayına alma.

## 3. Kabul Kriterleri
- [x] AC-1: Vitrinde 5 proje vardır; `/works/chukar-engine` 404 döner.
- [x] AC-2: Madde 7'deki ifadeler ve Rust/WASM/Go/Kafka `src/` içinde kullanıcıya görünen metinde veya metadata'da geçmez; bunu bir birim test korur.
- [x] AC-3: Hiçbir projede ölçüm, yüzde veya yasal uyumluluk iddiası yoktur.
- [x] AC-4: Her proje etiketi ilgili deponun bağımlılıklarında veya dillerinde karşılık bulur.
- [x] AC-5: Görselsiz projede yedek çerçeve görünür; kırık görsel veya boş bölüm yoktur.
- [x] AC-6: TR/EN/KU anahtar kümeleri eşittir; kullanılmayan anahtarlar üçünden de silinir.
- [x] AC-7: `bash scripts/check` ve Playwright testleri geçer; ana sayfa ve bir detay sayfası tarayıcıda görsel olarak doğrulanır.

## 4. Onayda Doğrulanacaklar
- Teknoloji listesinde olup kullanıcının anlatamayacağı bir madde varsa çıkarılır.
- Kürtçe metinler kullanıcı tarafından okunmalıdır.

## 5. Uygulama Notu (2026-12-15)
- Bağımsız inceleme sonrası kapsama eklendi: eski iddiaları veya eski site hâlini gösteren 10 kullanılmayan `public/` görseli silindi, 404 metni sadeleştirildi, koruma testi tüm `src/` klasörüne genişletildi.
- Açık kalan: Kürtçe metinlerin ve teknoloji listesinin kullanıcı tarafından okunması; proje metinlerinin EN/KU çevirisi.
- Kontrast düzeltmesi (kullanıcı onayı, 2026-12-15): dil seçici, iletişim formu, proje türü etiketleri ve küçük gri/turuncu metinler WCAG AA (4.5:1) üstüne çıkarıldı; `tests/unit/contrast.test.ts` korur.
