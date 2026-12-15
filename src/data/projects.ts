import type { Project } from "@/types/project";

/**
 * KÜRATÖRLÜ VİTRİN — TEK DOĞRULUK KAYNAĞI
 *
 * Bu dosya yalnızca gerçekten var olan, doğrulanmış projeleri listeler.
 * Yeni proje eklemek için bir kaydı kopyalayın, `slug` değerini benzersiz yapın,
 * metinleri gerçek projenize göre yazın ve `githubUrl` / `repoSlug` alanlarını
 * doldurun. Ekran görüntüsü eklemek isterseniz `public/projects/README.md` dosyasına bakın.
 */
export const initialProjects: Project[] = [
  {
    id: "proj-kidscare",
    title: "KidsCare",
    slug: "kidscare",
    category: "individual",
    source: "github",
    language: "TypeScript",
    tagline: "Kreşler için yönetim ve veli iletişim uygulaması",
    description:
      "Kreş, öğretmen ve veli arasındaki günlük iletişimi tek yerde toplayan uygulama. Yönetim paneli, mobil uygulama ve API'den oluşuyor; birden fazla kreşin kullanabileceği şekilde tasarlandı.",
    tags: ["TypeScript", "NestJS", "Next.js", "React Native", "Prisma"],
    githubUrl: "https://github.com/keklikabdullah07/kresyanimda",
    repoSlug: "keklikabdullah07/kresyanimda",
    featured: true,
    year: "2026",
    discipline: "Web ve mobil uygulama",
  },
  {
    id: "proj-moi-special",
    title: "Moi Special",
    slug: "moi-special",
    category: "individual",
    source: "github",
    language: "TypeScript",
    tagline: "Pastane ve fırın için web uygulaması",
    description:
      "Şanlıurfa'daki bir pastane için hazırlanan site ve yönetim paneli. Ürün ve sepet sayfalarının yanında sipariş, stok, personel ve finans ekranları var.",
    tags: ["Angular", "TypeScript", ".NET", "EF Core", "Tailwind CSS"],
    githubUrl: "https://github.com/keklikabdullah07/moi-special",
    repoSlug: "keklikabdullah07/moi-special",
    featured: true,
    year: "2026",
    discipline: "Web uygulaması",
  },
  {
    id: "proj-wecan",
    title: "weCAN",
    slug: "wecan",
    category: "individual",
    source: "github",
    language: "TypeScript",
    tagline: "Paten eğitimi için tanıtım sitesi",
    description:
      "Dersleri, paketleri ve galeriyi tanıtan bir site. İçerikler yönetim panelinden güncelleniyor.",
    tags: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Tailwind CSS"],
    githubUrl: "https://github.com/keklikabdullah07/weCAN",
    repoSlug: "keklikabdullah07/weCAN",
    featured: true,
    year: "2026",
    discipline: "Web sitesi ve yönetim paneli",
  },
  {
    id: "proj-ismailportfoy",
    title: "İsmail Portfolyo",
    slug: "ismailportfoy",
    category: "individual",
    source: "github",
    language: "TypeScript",
    tagline: "Kişisel portfolyo sitesi",
    description:
      "Bir kişi için hazırlanan portfolyo sitesi. Projeler, yetenekler ve iletişim mesajları yönetim panelinden takip ediliyor.",
    tags: ["Next.js", "TypeScript", "MongoDB", "Tailwind CSS"],
    githubUrl: "https://github.com/keklikabdullah07/ismailportfoy",
    repoSlug: "keklikabdullah07/ismailportfoy",
    featured: true,
    year: "2025",
    discipline: "Web sitesi ve yönetim paneli",
  },
  {
    id: "proj-bloodseal",
    title: "BloodSeal",
    slug: "bloodseal",
    category: "individual",
    source: "github",
    language: "C#",
    tagline: "2D karanlık fantastik idle RPG",
    description:
      "Godot ve C# ile geliştirilen, yandan görünümlü ve yarı otomatik savaşlı bir oyun.",
    tags: ["Godot", "C#"],
    githubUrl: "https://github.com/keklikabdullah07/BloodSeal",
    repoSlug: "keklikabdullah07/BloodSeal",
    featured: true,
    year: "2026",
    discipline: "Oyun",
  },
];
