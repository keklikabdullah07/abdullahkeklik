export type SupportedLocale = "tr" | "en" | "ku";

export interface TranslationDictionary {
  header: {
    discipline: string;
    navLabel: string;
    works: string;
    about: string;
    contact: string;
    menuOpen: string;
    menuClose: string;
  };
  hero: {
    quote: string;
    description: string;
    exploreCta: string;
    contactCta: string;
  };
  curatedWorks: {
    sectionBadge: string;
    title: string;
    subtitle: string;
    tabAll: string;
    tabSystems: string;
    tabWeb: string;
    caseStudyTitle: string;
    repoLabel: string;
  };
  bio: {
    sectionBadge: string;
    title1: string;
    title2: string;
    subtitle: string;
    quote: string;
    quoteHighlight: string;
    narrativeP1: string;
    narrativeP2: string;
    narrativeFocus: string;
    expertiseBadge: string;
    expertiseTitle: string;
    discipline1Title: string;
    discipline1Subtitle: string;
    discipline2Title: string;
    discipline2Subtitle: string;
    discipline3Title: string;
    discipline3Subtitle: string;
    discipline4Title: string;
    discipline4Subtitle: string;
    principlesBadge: string;
    principlesTitle: string;
    principle1Title: string;
    principle1Subtitle: string;
    principle1Desc: string;
    principle2Title: string;
    principle2Subtitle: string;
    principle2Desc: string;
    principle3Title: string;
    principle3Subtitle: string;
    principle3Desc: string;
    timelineBadge: string;
    timelineTitle: string;
    milestone1Role: string;
    milestone1Org: string;
    milestone1Desc: string;
    milestone2Role: string;
    milestone2Org: string;
    milestone2Desc: string;
    milestone3Role: string;
    milestone3Org: string;
    milestone3Desc: string;
  };
  contact: {
    sectionBadge: string;
    statusBadge: string;
    tagline: string;
    sendEmail: string;
    footerTitle: string;
    footerLoc: string;
    footerPatience: string;
  };
  contactForm: {
    badge: string;
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    contactLabel: string;
    contactPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitWhatsApp: string;
    submitEmail: string;
    validationError: string;
    directChannelsHeading: string;
  };
}
