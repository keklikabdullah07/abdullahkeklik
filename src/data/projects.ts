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
    id: "proj-rehasyon",
    title: "Rehasyon",
    slug: "rehasyon",
    category: "individual",
    source: "private",
    language: "TypeScript",
    tagline: {
      tr: "Özel eğitim merkezleri için yönetim sistemi. Bir merkez tarafından aktif olarak kullanılıyor.",
      en: "Management system for special education centres. In active use at one centre.",
      ku: "Pergala rêveberiyê ji bo navendên perwerdehiya taybet. Navendek wê bi awayekî çalak bi kar tîne.",
    },
    description: {
      tr: "Öğrenci kayıtları, yoklama, servis planı, rapor takibi ve kasa tek panelde. Kurumlar için demo, talep üzerine açılıyor.",
      en: "Student records, attendance, transport planning, report tracking and cash records in one panel. A demo is available to organisations on request.",
      ku: "Qeydên xwendekaran, amadebûn, plana servîsê, şopandina raporan û kase di yek panelê de. Ji bo saziyan demo li ser daxwazê tê vekirin.",
    },
    tags: ["Next.js", "TypeScript", "PostgreSQL", "Drizzle", "React Native"],
    featured: true,
    year: "2026",
    discipline: {
      tr: "Web uygulaması · mobil uygulama geliştiriliyor",
      en: "Web application · mobile app in development",
      ku: "Sepana web · sepana mobîl tê pêşxistin",
    },
    liveUrl: "https://rehasyon.com",
    previewImage: "/projects/rehasyon-preview.webp",
    shareImage: { src: "/projects/rehasyon-preview.webp", width: 1600, height: 1000 },
    previewAlt: {
      tr: "Rehasyon tanıtım sitesinin ana sayfası",
      en: "Home page of the Rehasyon website",
      ku: "Rûpela sereke ya malpera Rehasyon",
    },
    sections: [
      {
        id: "problem",
        heading: {
          tr: "Hangi sorunu çözüyor",
          en: "The problem it solves",
          ku: "Kîjan pirsgirêkê çareser dike",
        },
        image: {
          src: "/projects/rehasyon-ogrenciler.webp",
          width: 1600,
          height: 1154,
          alt: {
            tr: "Öğrenci listesi ekranı: tanı, seans ve servis bilgisi, veli telefonu ve durum sütunları; T.C. numaraları maskeli",
            en: "Student list screen with columns for diagnosis, sessions and transport, guardian phone and status; ID numbers are masked",
            ku: "Ekrana lîsteya xwendekaran: stûnên teşhîs, danişîn û servîs, telefona weliyê û rewş; hejmarên nasnameyê veşartî ne",
          },
          caption: {
            tr: "Öğrenci listesi, örnek verilerle.",
            en: "Student list, with sample data.",
            ku: "Lîsteya xwendekaran, bi daneyên nimûne.",
          },
        },
        body: {
          tr: "Rapor tarihleri, evrak, servis planı ve yoklama ayrı listelerde tutulunca aynı öğrenci birkaç yerden takip edilir. Rehasyon bunları tek panelde, öğrenci kaydına bağlı tutar.",
          en: "When report dates, documents, the transport plan and attendance live in separate lists, the same student has to be followed in several places. Rehasyon keeps them in one panel, linked to the student record.",
          ku: "Dema dîrokên raporan, belge, plana servîsê û amadebûn di lîsteyên cuda de bin, heman xwendekar li çend cihan tê şopandin. Rehasyon van di yek panelê de, girêdayî qeyda xwendekar digire.",
        },
      },
      {
        id: "features",
        heading: {
          tr: "Neler yapıyor",
          en: "What it does",
          ku: "Çi dike",
        },
        image: {
          src: "/projects/rehasyon-raporlar.webp",
          width: 1600,
          height: 1154,
          alt: {
            tr: "Rapor takibi ekranı: süresi dolan, yaklaşan ve geçerli rapor sayıları ile bitiş tarihli rapor listesi",
            en: "Report tracking screen showing counts of expired, expiring and valid reports and a list with expiry dates",
            ku: "Ekrana şopandina raporan: hejmara raporên qediyayî, nêzîkî qedandinê û derbasdar, û lîsteya bi dîrokên qedandinê",
          },
          caption: {
            tr: "Rapor takibi: kalan süreler ve randevu durumu, örnek verilerle.",
            en: "Report tracking: time left and appointment status, with sample data.",
            ku: "Şopandina raporan: dema mayî û rewşa randevûyê, bi daneyên nimûne.",
          },
        },
        items: [
          {
            title: {
              tr: "Öğrenci ve evrak",
              en: "Students and documents",
              ku: "Xwendekar û belge",
            },
            text: {
              tr: "Öğrenci ve veli bilgileri kaydedilir. Evraklar öğrenciye yüklenir, eksikler görünür.",
              en: "Student and guardian details are recorded. Documents are uploaded to the student, and missing ones are shown.",
              ku: "Agahiyên xwendekar û weliyê wî tên qeydkirin. Belge li qeyda xwendekar tên barkirin, yên kêm tên dîtin.",
            },
          },
          {
            title: {
              tr: "Rapor takibi",
              en: "Report tracking",
              ku: "Şopandina raporan",
            },
            text: {
              tr: "RAM ve hastane raporlarının bitiş tarihi izlenir. Randevular da burada tutulur.",
              en: "Expiry dates of hospital reports and RAM (guidance and research centre) reports are tracked. Appointments are kept here too.",
              ku: "Dîroka qedandina raporên RAM (navenda rêberî û lêkolînê) û yên nexweşxaneyê tê şopandin. Randevû jî li vir tên girtin.",
            },
          },
          {
            title: {
              tr: "Servis çizelgesi",
              en: "Transport schedule",
              ku: "Bernameya servîsê",
            },
            text: {
              tr: "Haftalık seans ve servis planı tutulur. Excel'deki çizelge içe aktarılabilir.",
              en: "Holds the weekly session and transport plan. An existing Excel schedule can be imported.",
              ku: "Plana heftane ya danişîn û servîsê tê girtin. Bernameya di Excelê de dikare were anîn hundir.",
            },
          },
          {
            title: {
              tr: "Yoklama ve aylık icmal",
              en: "Attendance and monthly summary",
              ku: "Amadebûn û kurteya mehane",
            },
            text: {
              tr: "Günlük yoklama girilir. Aylık katılım icmali çıkarılır ve onaylanır.",
              en: "Daily attendance is entered. A monthly attendance summary is produced and approved.",
              ku: "Amadebûna rojane tê nivîsîn. Kurteya amadebûnê ya mehane tê derxistin û pejirandin.",
            },
          },
          {
            title: {
              tr: "Kasa",
              en: "Cash records",
              ku: "Kase",
            },
            text: {
              tr: "Gelir ve giderler yazılır, bakiye hesaplanır.",
              en: "Income and expenses are recorded and the balance is calculated.",
              ku: "Dahat û lêçûn tên nivîsîn, bakiye tê hesabkirin.",
            },
          },
          {
            title: {
              tr: "Bildirimler",
              en: "Notifications",
              ku: "Agahdarî",
            },
            text: {
              tr: "RAM raporu bitişine 45 gün, hastane raporu 6 ay kala uyarıya girer. Bunlar her sabah 08:00'de tek özet bildirimle gönderilir. Eksik evrak ayrıca hatırlatılır.",
              en: "A RAM report enters the warning list 45 days before expiry, a hospital report 6 months before. They are sent as one summary every morning at 08:00. Missing documents are reminded separately.",
              ku: "Rapora RAM 45 roj, rapora nexweşxaneyê 6 meh berî qedandinê dikeve lîsteya hişyariyê. Her sibe saet 08:00an bi yek agahdariya kurt tên şandin. Belgeyên kêm jî cuda tên bîranîn.",
            },
          },
        ],
      },
      {
        id: "roles",
        heading: {
          tr: "Kimler kullanıyor",
          en: "Who uses it",
          ku: "Kî bi kar tîne",
        },
        image: {
          src: "/projects/rehasyon-yoklama.webp",
          width: 1600,
          height: 1154,
          alt: {
            tr: "Günlük yoklama ekranı: seans blokları, her öğrenci için Geldi, Gelmedi ve İzinli düğmeleri",
            en: "Daily attendance screen with session blocks and Present, Absent and Excused buttons for each student",
            ku: "Ekrana amadebûna rojane: beşên danişînan û ji bo her xwendekarî bişkokên Hat, Nehat û Bi destûr",
          },
          caption: {
            tr: "Günlük yoklama: seanslar ve servis bilgisi, örnek verilerle.",
            en: "Daily attendance: sessions and transport details, with sample data.",
            ku: "Amadebûna rojane: danişîn û agahiyên servîsê, bi daneyên nimûne.",
          },
        },
        body: {
          tr: "Her rol kendi yetkisindeki ekranları görür. Aşağıdakiler varsayılan yetkilerdir; kurum yöneticisi bunları değiştirebilir.",
          en: "Each role sees the screens it has permission for. These are the default permissions; the centre manager can change them.",
          ku: "Her rol ekranên li gorî destûra xwe dibîne. Yên li jêr destûrên standard in; rêveberê saziyê dikare wan biguherîne.",
        },
        items: [
          {
            title: {
              tr: "Kurum Yöneticisi",
              en: "Centre manager",
              ku: "Rêveberê saziyê",
            },
            text: {
              tr: "Kurumun bütün işlerini izler; kullanıcıları, yetkileri ve kasayı yönetir.",
              en: "Oversees the centre's work and manages users, permissions and cash records.",
              ku: "Karên saziyê dişopîne; bikarhêner, destûr û kaseyê bi rê ve dibe.",
            },
          },
          {
            title: {
              tr: "RAMcı",
              en: "RAM officer",
              ku: "Berpirsê RAM",
            },
            text: {
              tr: "Öğrenci kayıtlarını, evrakları, raporları ve randevuları takip eder.",
              en: "Follows student records, documents, reports and appointments.",
              ku: "Qeydên xwendekaran, belge, rapor û randevûyan dişopîne.",
            },
          },
          {
            title: {
              tr: "Psikolog",
              en: "Psychologist",
              ku: "Psîkolog",
            },
            text: {
              tr: "Öğrenci kayıtları ve yoklamayla çalışır, rapor takibini salt okur.",
              en: "Works with student records and attendance, with read-only access to report tracking.",
              ku: "Bi qeydên xwendekaran û amadebûnê re dixebite, şopandina raporan tenê dixwîne.",
            },
          },
          {
            title: {
              tr: "Servisçi",
              en: "Transport staff",
              ku: "Karmendê servîsê",
            },
            text: {
              tr: "Servis çizelgesini ve yoklamayı işler, öğrenci listesini salt okur.",
              en: "Updates the transport schedule and attendance, with read-only access to the student list.",
              ku: "Bernameya servîsê û amadebûnê dinivîse, lîsteya xwendekaran tenê dixwîne.",
            },
          },
        ],
      },
      {
        id: "decisions",
        heading: {
          tr: "Nasıl geliştirildi",
          en: "How it was built",
          ku: "Çawa hat pêşxistin",
        },
        items: [
          {
            title: {
              tr: "Kuruma ayrı veritabanı",
              en: "A database per centre",
              ku: "Ji bo her saziyê danegeheke cuda",
            },
            text: {
              tr: "Her kurum kendi veritabanıyla kurulur. Kurumlar aynı tabloları paylaşmaz.",
              en: "Each centre is set up with its own database. Centres do not share tables.",
              ku: "Her sazî bi danegeha xwe tê sazkirin. Sazî heman tabloyan parve nakin.",
            },
          },
          {
            title: {
              tr: "Rol yetkileri",
              en: "Role permissions",
              ku: "Destûrên li gorî rolê",
            },
            text: {
              tr: "Yetki role göre sunucuda denetlenir. Yetkisi olmayan rol T.C. kimlik numarasını maskeli görür.",
              en: "Permissions are checked on the server by role. Roles without permission see the national ID number masked.",
              ku: "Destûr li gorî rolê li serverê tê kontrolkirin. Rola bê destûr hejmara nasnameyê veşartî (maskekirî) dibîne.",
            },
          },
          {
            title: {
              tr: "Onaylanan ay kilitlenir",
              en: "Approved months are locked",
              ku: "Meha pejirandî tê girtin",
            },
            text: {
              tr: "İcmali onaylanan ayın yoklaması kilitlenir. Düzeltme ayrı bir kayıt olarak eklenir.",
              en: "Once a monthly summary is approved, that month's attendance is locked. Corrections are added as separate entries.",
              ku: "Piştî ku kurteya mehê hat pejirandin, amadebûna wê mehê tê girtin. Rastkirin wekî qeydeke cuda tê zêdekirin.",
            },
          },
          {
            title: {
              tr: "İşlem geçmişi",
              en: "Change history",
              ku: "Dîroka guhertinan",
            },
            text: {
              tr: "Kayıtlardaki değişiklikler işlem geçmişine yazılır. Yönetici bu geçmişi görebilir.",
              en: "Changes to records are written to a history log that the manager can read.",
              ku: "Guhertinên di qeydan de di dîroka guhertinan de tên nivîsîn. Rêveber dikare vê dîrokê bibîne.",
            },
          },
          {
            title: {
              tr: "Excel'den aktarma",
              en: "Import from Excel",
              ku: "Anîna ji Excelê",
            },
            text: {
              tr: "Öğrenci farkları ve yeni kasa kayıtları önce ekranda gösterilir. Onaylananlar yazılır.",
              en: "Student differences and new cash entries are shown on screen first. Only what you approve is saved.",
              ku: "Cudahiyên xwendekaran û qeydên nû yên kaseyê pêşî li ekranê tên nîşandan. Tenê yên pejirandî tên tomarkirin.",
            },
          },
        ],
      },
      {
        id: "status",
        heading: {
          tr: "Şu anki durum",
          en: "Current status",
          ku: "Rewşa niha",
        },
        body: {
          tr: "Bir özel eğitim ve rehabilitasyon merkezi Rehasyon'u kullanıyor. Telefon uygulaması geliştiriliyor; henüz mağazada değil.",
          en: "One special education and rehabilitation centre uses Rehasyon. The phone app is in development and is not yet in the app stores.",
          ku: "Navendeke perwerdehiya taybet û rehabîlîtasyonê Rehasyonê bi kar tîne. Sepana telefonê tê pêşxistin; hîn di dikanên sepanan de nîne.",
        },
      },
    ],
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
