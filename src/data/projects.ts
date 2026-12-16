import type { Project } from "@/types/project";

/**
 * KÜRATÖRLÜ VİTRİN — TEK DOĞRULUK KAYNAĞI
 *
 * Bu dosya yalnızca gerçekten var olan, doğrulanmış projeleri listeler.
 * Yeni proje eklemek için bir kaydı kopyalayın, `slug` değerini benzersiz yapın,
 * metinleri gerçek projenize göre yazın ve `liveUrl` alanını ürünün tanıtım
 * sitesiyle doldurun. Ekran görüntüsü eklemek isterseniz `public/projects/README.md`
 * dosyasına bakın.
 *
 * `tagline`, `description` ve `discipline` üç dilli metindir (tr / en / ku);
 * arayüz aktif dile göre çözer.
 */
export const initialProjects: Project[] = [
  {
    id: "proj-rehabis",
    title: "Rehabis",
    slug: "rehabis",
    category: "individual",
    source: "private",
    language: "TypeScript",
    tagline: {
      tr: "Özel eğitim merkezleri için yönetim sistemi. Bir merkez tarafından aktif olarak kullanılıyor.",
      en: "Management system for special education centres. In active use at one centre.",
      ku: "Pergala rêveberiyê ji bo navendên perwerdehiya taybet. Navendek wê bi awayekî çalak bi kar tîne.",
    },
    description: {
      tr: "Öğrenci kayıtları, yoklama, servis planı, rapor takibi ve kasa tek panelde. Bir özel eğitim ve rehabilitasyon merkezi tarafından aktif olarak kullanılıyor. Kurumlar için demo, talep üzerine açılıyor.",
      en: "Student records, attendance, transport planning, report tracking and cash records in one panel. In active use at a special education and rehabilitation centre. A demo is available to organisations on request.",
      ku: "Qeydên xwendekaran, amadebûn, plana servîsê, şopandina raporan û kase di yek panelê de. Navendeke perwerdehiya taybet û rehabîlîtasyonê wê bi awayekî çalak bi kar tîne. Ji bo saziyan demo li ser daxwazê tê vekirin.",
    },
    tags: ["Next.js", "TypeScript", "PostgreSQL", "Drizzle", "React Native"],
    featured: true,
    year: "2026",
    discipline: {
      tr: "Web ve mobil uygulama",
      en: "Web and mobile application",
      ku: "Sepana web û mobîl",
    },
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
    tagline: {
      tr: "Kreşler için yönetim ve veli iletişim uygulaması (geliştiriliyor)",
      en: "Management and parent communication app for nurseries (in development)",
      ku: "Sepana rêveberiyê û têkiliya bi dêûbavan re ji bo kreşan (tê pêşxistin)",
    },
    description: {
      tr: "Yoklama, günlük raporlar, yemek menüsü ve mesajlaşma tek yerde. Kreş yönetimi web panelini, öğretmenler ve veliler mobil uygulamayı kullanacak şekilde tasarlandı. Şu anda geliştiriliyor.",
      en: "Attendance, daily reports, meal menus and messaging in one place. Designed so that nursery management uses the web panel, while teachers and parents use the mobile app. Currently in development.",
      ku: "Amadebûn, raporên rojane, menuya xwarinê û peyamşandin li yek cihî. Wisa hatiye sêwirandin ku rêveberiya kreşê panela web, mamoste û dêûbav jî sepana mobîl bi kar bînin. Niha tê pêşxistin.",
    },
    tags: ["TypeScript", "NestJS", "Next.js", "React Native", "Prisma"],
    featured: true,
    year: "2026",
    discipline: {
      tr: "Web ve mobil uygulama",
      en: "Web and mobile application",
      ku: "Sepana web û mobîl",
    },
    liveUrl: "https://kresyanimda.abdullahkeklik.com.tr",
    previewImage: "/projects/kresyanimda-preview.webp",
    previewAlt: {
      tr: "Kreş Yanımda tanıtım sitesinin ana sayfası",
      en: "Home page of the Kreş Yanımda website",
      ku: "Rûpela sereke ya malpera Kreş Yanımda",
    },
  },
];
