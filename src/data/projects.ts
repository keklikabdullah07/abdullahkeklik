import type { Project } from "@/types/project";

/**
 * KÜRATÖRLÜ VİTRİN — TEK DOĞRULUK KAYNAĞI
 *
 * Bu dosya yalnızca gerçekten var olan, doğrulanmış projeleri listeler.
 * Yeni proje eklemek için bir kaydı kopyalayın, `slug` değerini benzersiz yapın,
 * metinleri gerçek projenize göre yazın ve `liveUrl` alanını ürünün tanıtım
 * sitesiyle doldurun. Ekran görüntüsü eklemek isterseniz `public/projects/README.md`
 * dosyasına bakın.
 */
export const initialProjects: Project[] = [
  {
    id: "proj-rehabis",
    title: "Rehabis",
    slug: "rehabis",
    category: "individual",
    source: "private",
    language: "TypeScript",
    tagline: "Özel eğitim merkezleri için yönetim sistemi",
    description:
      "Öğrenci kayıtları, yoklama, servis planı, rapor takibi ve kasa tek panelde. Bir özel eğitim ve rehabilitasyon merkezi tarafından aktif olarak kullanılıyor. Kurumlar için demo, talep üzerine açılıyor.",
    tags: ["Next.js", "TypeScript", "PostgreSQL", "Drizzle", "React Native"],
    featured: true,
    year: "2026",
    discipline: "Web ve mobil uygulama",
    liveUrl: "https://rehabis.abdullahkeklik.com.tr",
    previewImage: "/projects/rehabis-preview.webp",
    previewAlt: {
      tr: "Rehabis tanıtım sitesinin ana sayfası",
      en: "Home page of the Rehabis website",
      ku: "Rûpela sereke ya malpera Rehabis",
    },
  },
  {
    id: "proj-kresyanimda",
    title: "Kreş Yanımda",
    slug: "kresyanimda",
    category: "individual",
    source: "private",
    language: "TypeScript",
    tagline: "Kreşler için yönetim ve veli iletişim uygulaması (geliştiriliyor)",
    description:
      "Yoklama, günlük raporlar, yemek menüsü ve mesajlaşma tek yerde. Kreş yönetimi web panelini, öğretmenler ve veliler mobil uygulamayı kullanacak şekilde tasarlandı. Şu anda geliştiriliyor.",
    tags: ["TypeScript", "NestJS", "Next.js", "React Native", "Prisma"],
    featured: true,
    year: "2026",
    discipline: "Web ve mobil uygulama",
    liveUrl: "https://kresyanimda.abdullahkeklik.com.tr",
    previewImage: "/projects/kresyanimda-preview.webp",
    previewAlt: {
      tr: "Kreş Yanımda tanıtım sitesinin ana sayfası",
      en: "Home page of the Kreş Yanımda website",
      ku: "Rûpela sereke ya malpera Kreş Yanımda",
    },
  },
];
