export type SupportedLocale = "tr" | "en" | "ku";

export interface TranslationDictionary {
  a11y: {
    skipLink: string;
    medallionLabel: string;
    medallionToggle: string;
    monogramAlt: string;
    emblemAlt: string;
  };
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
    caseStudyTitle: string;
    repoLabel: string;
    sourceGithub: string;
    sourceGitlab: string;
    sourcePrivate: string;
    previewFallbackLabel: string;
    galleryBadge: string;
    galleryHeading: string;
    liveLinkLabel: string;
    stackLabel: string;
  };
  bio: {
    sectionBadge: string;
    title: string;
    intro: string;
    stackTitle: string;
  };
  contact: {
    sectionBadge: string;
    tagline: string;
    headline1: string;
    headline2: string;
    logoAlt: string;
    sendEmail: string;
    footerTitle: string;
    footerLoc: string;
  };
  projectDetail: {
    back: string;
    project: string;
    homeLabel: string;
    client: string;
    year: string;
    type: string;
    technologies: string;
    visitSite: string;
    sourceCode: string;
    overview: string;
    next: string;
    notFoundBadge: string;
    notFoundTitle: string;
    notFoundText: string;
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
    templateRequestTitle: string;
    templateFromLabel: string;
    templateContactLabel: string;
    templateMessageLabel: string;
    templateNameLabel: string;
    templateDefaultMessage: string;
    templateSentVia: string;
    emailSubjectPrefix: string;
    emailBodyTitle: string;
    emailSentDateLabel: string;
  };
}
