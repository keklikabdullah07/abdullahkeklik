import type { Project } from "@/types/project";

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * KÜRATÖRLÜ VİTRİN — TEK DOĞRULUK KAYNAĞI
 * ─────────────────────────────────────────────────────────────────────────────
 * Bu dosya elle seçilmiş projeleri listeler. Vitrin hiçbir zaman GitHub/GitLab
 * hesabını otomatik taramaz; aşağıdaki kayıtlar bilinçli bir editoryal seçkidir.
 *
 * YENİ PROJE EKLEMEK (drop-in, dakikalar sürer):
 *  1. Aşağıdaki bir kaydı kopyalayın ve `slug` değerini benzersiz yapın.
 *  2. `source` alanını "github" | "gitlab" | "private" olarak işaretleyin.
 *     - "github"/"gitlab" → `githubUrl` / `gitlabUrl` **ve** `repoSlug` ("kullanici/depo") zorunludur.
 *     - "private" → repo URL'si ve `repoSlug` **yazılmaz**; `client` alanına "Kurumsal / NDA" gibi
 *       genel bir ifade bırakın (müşteri sırrı ifşa etmeyin).
 *     - Hazır GitLab ve Kurumsal / NDA şablonları dosyanın **sonundaki yorum bloğunda** durur;
 *       yalnızca gerçek, doğrulanmış verinizle doldurup canlıya alın.
 *  3. Önizleme görselinizi `public/projects/<slug>-preview.webp` (16:10) olarak bırakın ve
 *     `previewImage` alanını `/projects/<slug>-preview.webp` yapın.
 *     (Sözleşme ve ölçüler: `public/projects/README.md`)
 *  4. `previewAlt` üç dilde anlamlı bir açıklama taşır; galeri için `gallery` ekleyin.
 *  5. `npm run dev` → `/` ve `/works/<slug>` yüzeylerini kontrol edin.
 *
 * İsteğe bağlı metadata zenginleştirme (`src/services/repoMetadataService.ts`) yalnızca
 * `repoSlug` yazılmış herkese açık depolar için çalışır ve her zaman bu yerel veriye düşer.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const initialProjects: Project[] = [
  {
    id: "proj-chukar",
    title: "Chukar High-Speed Engine",
    slug: "chukar-engine",
    category: "individual",
    source: "github",
    language: "Rust",
    tagline: "Yüksek hızlı, bellek dostu kural ve veri işleme motoru",
    description:
      "TypeScript ve Rust FFI ile geliştirilmiş, GC baskısını sıfıra indiren ve 60 FPS garantili asenkron olay hattı sağlayan açık kaynak çekirdek mimari.",
    tags: ["Rust", "TypeScript", "WASM", "Zero-GC"],
    githubUrl: "https://github.com/keklikabdullah07/chukar-engine",
    repoSlug: "keklikabdullah07/chukar-engine",
    previewImage: "/projects/chukar-engine-preview.svg",
    previewAlt: {
      tr: "Chukar Engine önizlemesi: halka tampon ve asenkron olay hattı şeması",
      en: "Chukar Engine preview: ring buffer and asynchronous event pipeline schematic",
      ku: "Pêşdîtina Chukar Engine: şemaya bîrê ya dorpêç û boriya bûyerên asînkron",
    },
    // ÖRNEK GALERİ — gerçek ekran görüntüleriyle değiştirin:
    //   public/projects/chukar-engine-01.webp, chukar-engine-02.webp …
    gallery: [
      {
        src: "/projects/chukar-engine-01.svg",
        alt: {
          tr: "Chukar Engine telemetri konsolu: kare bütçesi ve bellek tahsis çubukları",
          en: "Chukar Engine telemetry console: frame budget and memory allocation bars",
          ku: "Konsola telemetriyê ya Chukar Engine: büdceya çarçoveyê û şivên veqetandina bîrê",
        },
      },
      {
        src: "/projects/chukar-engine-02.svg",
        alt: {
          tr: "Chukar Engine halka tampon detayı: önceden tahsis edilmiş bellek dilimleri",
          en: "Chukar Engine ring buffer detail: pre-allocated memory slices",
          ku: "Hûrgulîya bîrê ya dorpêç a Chukar Engine: dilîmên bîrê yên pêş-veqetandî",
        },
      },
    ],
    featured: true,
    highlightMetric: "60 FPS · 0ms GC",
    year: "2026",
    client: "Açık Kaynak Çekirdek",
    discipline: "Sistem Mimarisi",
    challenge:
      "Yoğun olay akışlarında (60+ FPS) tarayıcı JavaScript motorunun çöp toplayıcısı (Garbage Collector) bellek temizleme anlarında mikro takılmalara (frame-drop) yol açıyordu. Hedef, bellek tahsisini (allocation) sıfıra indiren bir veri işleme omurgası kurmaktı.",
    solution:
      "Tüm veri akışı Rust ile yazılıp WebAssembly (WASM) ikilisine derlendi. JavaScript tarafında önceden tahsis edilmiş çift arabellek (Object Pooling & Ring Buffer) kullanılarak çalışma anında sıfır nesne üretimi sağlandı ve 60 FPS kilitlendi.",
    impact: [
      "Çöp toplayıcı duraklama süresi (GC Pause Time) 0 ms'ye düşürüldü",
      "Saniyede 250.000 asenkron olay 2.4 ms gecikmeyle işlendi",
      "RAM tüketimi geleneksel çözümlere kıyasla %68 azaltıldı",
    ],
    deliverables: [
      "WASM Core Engine ikilisi ve npm paketi",
      "TypeScript tip güvenli kural tanımlayıcı (DSL)",
      "Canlı telemetri ve bellek profilleyici önizleme konsolu",
    ],
  },
  {
    id: "proj-bloodseal",
    title: "BloodSeal Security Core",
    slug: "bloodseal",
    category: "individual",
    source: "github",
    language: "C#",
    tagline: "Kriptografik veri mühürleme ve denetim izi omurgası",
    description:
      "C# ve .NET 9 ile inşa edilmiş, değiştirilemez veri bütünlüğü sağlayan, asimetrik imza ve SHA-384 tabanlı mühürleme kütüphanesi.",
    tags: ["C#", ".NET 9", "Cryptography", "Security", "Zero-Trust"],
    githubUrl: "https://github.com/keklikabdullah07/BloodSeal",
    repoSlug: "keklikabdullah07/BloodSeal",
    previewImage: "/projects/bloodseal-preview.svg",
    previewAlt: {
      tr: "BloodSeal önizlemesi: zincirlenmiş hash blokları ve kriptografik mühür halkası",
      en: "BloodSeal preview: chained hash blocks and cryptographic seal ring",
      ku: "Pêşdîtina BloodSeal: blokên hash ên zincîrkirî û çembera mohra krîptografîk",
    },
    featured: true,
    highlightMetric: "SHA-384 · Zero-Trust",
    year: "2026",
    client: "Açık Kaynak Güvenlik",
    discipline: "Kriptografi & .NET",
    challenge:
      "Kritik işlem loglarının ve veritabanı kayıtlarının sonradan manipüle edilmesini engelleyen, yüksek hızlı ve asgari bellek ayak izine sahip bir mühürleme protokolü gereksinimi.",
    solution:
      "Memory<T> ve Span<T> yapıları kullanılarak sıfır GC tahsisiyle çalışan, her işlem kaydına blokzincir benzeri zincirlenmiş hash ve kriptografik mühür basan .NET 9 çekirdeği geliştirildi.",
    impact: [
      "Mikrosaniye seviyesinde (0.04 ms) anlık kayıt mühürleme performansı",
      "Değiştirilemez denetim zinciriyle tam yasal uyumluluk",
      "Yüksek işlem yükü altında %0 GC bellek sızıntısı",
    ],
    deliverables: [
      "C# .NET 9 NuGet kütüphanesi",
      "Asimetrik anahtar yönetimi ve mühür doğrulama CLI aracı",
      "Birim ve entegrasyon test süiti",
    ],
  },
  {
    id: "proj-kidscare",
    title: "KidsCare Pedagogical Analytics",
    slug: "kidscare",
    category: "individual",
    source: "github",
    language: "TypeScript",
    tagline: "Çocuk gelişim takibi ve pedagojik veri izleme platformu",
    description:
      "Erken çocukluk döneminde bilişsel ve fiziksel gelişim eğrilerini görselleştiren, ebeveyn ve uzmanlar için modern web arayüzü.",
    tags: ["TypeScript", "React", "Next.js", "Data-Viz"],
    githubUrl: "https://github.com/keklikabdullah07/kidscare",
    repoSlug: "keklikabdullah07/kidscare",
    previewImage: "/projects/kidscare-preview.svg",
    previewAlt: {
      tr: "KidsCare önizlemesi: persantil gelişim eğrileri ve ölçüm eksenleri",
      en: "KidsCare preview: percentile growth curves and measurement axes",
      ku: "Pêşdîtina KidsCare: xêzên geşepêdanê yên persentîl û eksenên pîvanê",
    },
    featured: true,
    highlightMetric: "Gelişim Analitiği",
    year: "2026",
    client: "Sağlık & Pedagoji",
    discipline: "Frontend Mimarisi",
    challenge:
      "Pedagojik standart gelişim normlarını karmaşık tablolardan çıkarıp, ebeveynlerin tek bakışta anlayabileceği sakin, anlaşılır ve veri odaklı bir arayüze dönüştürmek.",
    solution:
      "TypeScript ve modern React ekosistemi üzerinde; duyarlı grafikler, persantil hesaplama motorları ve veri gizliliğine tam uyumlu bir kullanıcı deneyimi kurgulandı.",
    impact: [
      "Persantil normlarının anlık dinamik hesaplanması ve görselleştirilmesi",
      "Mobil ve masaüstü arası kesintisiz duyarlı (responsive) deneyim",
      "Uçtan uca tip güvenli veri akışı ve sıfır çalışma anı (runtime) hatası",
    ],
    deliverables: [
      "Next.js web arayüzü ve görselleştirme modülleri",
      "Persantil eğrisi hesaplama kütüphanesi",
      "Kullanıcı odaklı rapor dışa aktarma (PDF/JSON)",
    ],
  },
  {
    id: "proj-wecan",
    title: "WeCAN Collaborative Network",
    slug: "wecan",
    category: "individual",
    source: "github",
    language: "TypeScript",
    tagline: "Topluluk koordinasyonu ve gerçek zamanlı işbirliği ekosistemi",
    description:
      "Dağıtık ekipler için modern etkileşim, canlı oda yönetimi ve eşzamanlı veri paylaşımı sunan tam donanımlı web platformu.",
    tags: ["TypeScript", "WebSocket", "Node.js", "Tailwind"],
    githubUrl: "https://github.com/keklikabdullah07/weCAN",
    repoSlug: "keklikabdullah07/weCAN",
    previewImage: "/projects/wecan-preview.svg",
    previewAlt: {
      tr: "WeCAN önizlemesi: eşzamanlı düğüm ağı ve canlı çalışma odaları",
      en: "WeCAN preview: concurrent node graph and live collaboration rooms",
      ku: "Pêşdîtina WeCAN: tora girêkan a hevdem û odeyên hevkariyê yên zindî",
    },
    featured: true,
    highlightMetric: "Canlı Eşzamanlama",
    year: "2025",
    client: "Topluluk İletişimi",
    discipline: "Full-Stack Mühendisliği",
    challenge:
      "Aynı anda yüzlerce katılımcının ortak çalışma alanında gecikmesiz senkronizasyonunu sağlamak ve bağlantı kopmalarında veri kaybı yaşatmamak.",
    solution:
      "WebSocket tabanlı durum eşleme mimarisi (CRDT ilkeleriyle) kuruldu. Node.js arka ucu ve hafif istemci önbelleği ile çevrimdışı dayanıklılık sağlandı.",
    impact: [
      "Olay dağıtım gecikmesi 15 ms'nin altında tutuldu",
      "Düşük bant genişliğinde bile kesintisiz çalışma stabilitesi",
      "Modüler bileşen mimarisiyle hızlı geliştirme döngüsü",
    ],
    deliverables: [
      "WebSocket durum yöneticisi ve sunucu omurgası",
      "Gerçek zamanlı arayüz paneli",
      "Grup ve yetki yönetim API'si",
    ],
  },
  {
    id: "proj-moi-special",
    title: "Moi Special Showcase",
    slug: "moi-special",
    category: "individual",
    source: "github",
    language: "TypeScript",
    tagline: "Küratörlü editoryal vitrin ve özel tasarım deneyimi",
    description:
      "Kişiye özel lüks ürünler için tasarlanmış; akıcı geçişler, cömert negatif alan ve sakin editoryal tipografi barındıran modern vitrin.",
    tags: ["TypeScript", "Next.js", "Tailwind", "Motion"],
    githubUrl: "https://github.com/keklikabdullah07/moi-special",
    repoSlug: "keklikabdullah07/moi-special",
    previewImage: "/projects/moi-special-preview.svg",
    previewAlt: {
      tr: "Moi Special önizlemesi: editoryal vitrin yerleşimi ve ürün çerçevesi",
      en: "Moi Special preview: editorial showcase layout and product frame",
      ku: "Pêşdîtina Moi Special: sêwiranê pêşangeha edîteryal û çarçoveya hilberê",
    },
    featured: true,
    highlightMetric: "Editoryal Zanaat",
    year: "2025",
    client: "Özel Vitrin Tasarımı",
    discipline: "Kreatif Etkileşim",
    challenge:
      "Geleneksel kalabalık e-ticaret siteleri yerine, ürünün hikayesini ve zanaatını öne çıkaran sessiz lüks (quiet luxury) estetiğini dijitale aktarmak.",
    solution:
      "Next.js App Router üzerinde, Lenis akışkan kaydırma ve cömert keten/obsidyen zemin dengesiyle inşa edildi.",
    impact: [
      "Lenis eylemsiz kaydırma ile pürüzsüz editoryal gezinme akışı",
      "Lighthouse performans skoru 98/100",
      "Taktil mikro-etkileşimler ile yüksek marka prestiji",
    ],
    deliverables: [
      "Editoryal ürün vitrini ve sepet deneyimi",
      "Yüksek çözünürlüklü görsel sunum katmanı",
      "Responsive mikro-animasyon kütüphanesi",
    ],
  },
  {
    id: "proj-ismailportfoy",
    title: "Ismail Portfoy Wealth Desk",
    slug: "ismailportfoy",
    category: "individual",
    source: "github",
    language: "TypeScript",
    tagline: "Varlık yönetimi ve finansal portföy analiz arayüzü",
    description:
      "Finansal varlıkların performans analizini, getiri eğrilerini ve risk metriklerini temiz bir analitik dashboard üzerinde sunan modern web uygulaması.",
    tags: ["TypeScript", "Next.js", "Fintech", "Recharts"],
    githubUrl: "https://github.com/keklikabdullah07/ismailportfoy",
    repoSlug: "keklikabdullah07/ismailportfoy",
    previewImage: "/projects/ismailportfoy-preview.svg",
    previewAlt: {
      tr: "Ismail Portfoy önizlemesi: getiri çubukları ve varlık dağılım halkası",
      en: "Ismail Portfoy preview: return bars and asset allocation ring",
      ku: "Pêşdîtina Ismail Portfoy: şivên dahatê û çembera belavkirina sermiyan",
    },
    featured: true,
    highlightMetric: "Portföy Analitiği",
    year: "2025",
    client: "Finansal Analiz Desk",
    discipline: "Fintech Dashboard",
    challenge:
      "Karmaşık finansal getiri formüllerini ve çoklu varlık dağılımlarını kullanıcının saniyeler içinde yorumlayabileceği sade bir yönetim paneline dönüştürmek.",
    solution:
      "Recharts ve TypeScript kullanılarak gecikmesiz, etkileşimli grafikler ve portföy ağırlık hesaplayıcıları kodlandı.",
    impact: [
      "Veri yükleme ve render süreleri 150 ms'nin altına indi",
      "Kullanıcı dostu varlık dağılım simülasyonu",
      "Mobil uyumlu finansal takip paneli",
    ],
    deliverables: [
      "Varlık yönetim dashboard arayüzü",
      "Etkileşimli getiri grafik motoru",
      "Veri dışa aktarma modülü",
    ],
  },
];

/*
 * ─────────────────────────────────────────────────────────────────────────────
 * HAZIR ŞABLONLAR — YALNIZCA GERÇEK VERİNİZLE DOLDURUN (şu an canlı DEĞİL)
 * ─────────────────────────────────────────────────────────────────────────────
 * Canlı `initialProjects` dizisi yalnızca doğrulanmış, gerçekten var olan
 * kayıtları taşır. Aşağıdaki şablonlar bilerek yorum içindedir: doğrulanmamış
 * bir depo URL'sini veya NDA iddiasını vitrine koymayın.
 *
 * Kullanım: şablonu kopyalayın, `initialProjects` dizisinin içine yapıştırın,
 * `slug`/`title`/URL alanlarını kendi gerçek projenizle değiştirin ve
 * `previewImage` dosyasını `public/projects/` altına bırakın.
 *
 * ── ŞABLON A — GitLab kaynağı ───────────────────────────────────────────────
 * {
 *   id: "proj-ornek-gitlab",
 *   title: "Örnek GitLab Projesi",
 *   slug: "ornek-gitlab",
 *   category: "individual",
 *   source: "gitlab",
 *   language: "TypeScript",
 *   tagline: "Tek cümlelik değer önerisi",
 *   description: "Projenin ne yaptığını 1-2 cümleyle anlatın.",
 *   tags: ["TypeScript", "Node.js"],
 *   gitlabUrl: "https://gitlab.com/<kullanici>/<depo>",
 *   repoSlug: "<kullanici>/<depo>",
 *   previewImage: "/projects/ornek-gitlab-preview.svg",
 *   previewAlt: {
 *     tr: "Örnek GitLab projesi önizlemesi",
 *     en: "Sample GitLab project preview",
 *     ku: "Pêşdîtina projeya GitLab ya nimûne",
 *   },
 *   featured: false,
 *   year: "2026",
 *   client: "Açık Kaynak",
 *   discipline: "Full-Stack Mühendisliği",
 *   challenge: "…",
 *   solution: "…",
 *   impact: ["…", "…", "…"],
 *   deliverables: ["…", "…"],
 * }
 *
 * ── ŞABLON B — Kurumsal / NDA (private) ────────────────────────────────────
 * Repo URL'si ve `repoSlug` YAZILMAZ; `client` genel bir ifade taşır ve
 * müşteri sırrı ifşa edilmez.
 * {
 *   id: "proj-ornek-nda",
 *   title: "Örnek Kurumsal Proje",
 *   slug: "ornek-nda",
 *   category: "corporate",
 *   source: "private",
 *   language: "TypeScript",
 *   tagline: "Tek cümlelik değer önerisi",
 *   description: "Müşteri adını vermeden projenin kapsamını anlatın.",
 *   tags: ["TypeScript", "Next.js"],
 *   previewImage: "/projects/ornek-nda-preview.svg",
 *   previewAlt: {
 *     tr: "Örnek kurumsal proje önizlemesi",
 *     en: "Sample enterprise project preview",
 *     ku: "Pêşdîtina projeya sazî ya nimûne",
 *   },
 *   featured: false,
 *   year: "2026",
 *   client: "Kurumsal / NDA",
 *   discipline: "Kreatif Etkileşim",
 *   challenge: "…",
 *   solution: "…",
 *   impact: ["…", "…", "…"],
 *   deliverables: ["…", "…"],
 * }
 * ─────────────────────────────────────────────────────────────────────────────
 */
