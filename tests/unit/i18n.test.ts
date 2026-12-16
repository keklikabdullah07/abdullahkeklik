import enDict from "@/locales/en.json";
import kuDict from "@/locales/ku.json";
import trDict from "@/locales/tr.json";
import type { TranslationDictionary } from "@/types/i18n";
import { describe, expect, it } from "vitest";

const dicts: { lang: string; dict: TranslationDictionary }[] = [
  { lang: "TR", dict: trDict },
  { lang: "EN", dict: enDict },
  { lang: "KU", dict: kuDict },
];

describe("i18n Multilingual Integrity (TR / EN / KU)", () => {
  it("all 3 dictionaries should have matching top-level keys", () => {
    const trKeys = Object.keys(trDict).sort();
    const enKeys = Object.keys(enDict).sort();
    const kuKeys = Object.keys(kuDict).sort();

    expect(enKeys).toEqual(trKeys);
    expect(kuKeys).toEqual(trKeys);
  });

  it("her namespace kendi içinde TR/EN/KU anahtar paritesi taşır", () => {
    for (const namespace of Object.keys(trDict) as (keyof TranslationDictionary)[]) {
      const trKeys = Object.keys(trDict[namespace]).sort();
      const enKeys = Object.keys(enDict[namespace]).sort();
      const kuKeys = Object.keys(kuDict[namespace]).sort();

      expect(enKeys, `${namespace} EN anahtar farkı`).toEqual(trKeys);
      expect(kuKeys, `${namespace} KU anahtar farkı`).toEqual(trKeys);
    }
  });

  it("header translations should exist and be non-empty (yeni sadeleştirilmiş sözleşme)", () => {
    for (const { lang, dict } of dicts) {
      expect(dict.header.discipline.length, `${lang} discipline`).toBeGreaterThan(0);
      expect(dict.header.navLabel.length, `${lang} navLabel`).toBeGreaterThan(0);
      expect(dict.header.works.length, `${lang} works`).toBeGreaterThan(0);
      expect(dict.header.about.length, `${lang} about`).toBeGreaterThan(0);
      expect(dict.header.contact.length, `${lang} contact`).toBeGreaterThan(0);
      expect(dict.header.menuOpen.length, `${lang} menuOpen`).toBeGreaterThan(0);
      expect(dict.header.menuClose.length, `${lang} menuClose`).toBeGreaterThan(0);
    }
  });

  it("silinen özelliklerin i18n anahtarları hiçbir sözlükte kalmamalıdır", () => {
    const removedNamespaces = [
      "preloader",
      "commandPalette",
      "craftLab",
      "architectureDiagram",
      "techRadar",
      "fieldNotes",
      "directoryModal",
      "manifesto",
    ];

    for (const { lang, dict } of dicts) {
      for (const ns of removedNamespaces) {
        expect(dict, `${lang} içinde ${ns} kalmamalı`).not.toHaveProperty(ns);
      }
      expect(dict.header, `${lang} openToWork kalmamalı`).not.toHaveProperty("openToWork");
      expect(dict.header, `${lang} directory kalmamalı`).not.toHaveProperty("directory");
    }
  });

  it("bio namespace yalın anahtar setini 3 dilde taşır (Spec 0034)", () => {
    const requiredBioKeys = ["sectionBadge", "title", "intro", "stackTitle"];

    for (const { lang, dict } of dicts) {
      for (const key of requiredBioKeys) {
        const value = (dict.bio as Record<string, string>)[key];
        expect(value, `${lang} bio.${key} eksik`).toBeDefined();
        expect(value.length, `${lang} bio.${key} boş`).toBeGreaterThan(0);
      }
    }
  });

  it("curatedWorks.repoLabel 3 dilde tanımlıdır", () => {
    for (const { lang, dict } of dicts) {
      expect(dict.curatedWorks.repoLabel.length, `${lang} repoLabel`).toBeGreaterThan(0);
    }
  });

  it("curatedWorks küratörlü önizleme anahtarları 3 dilde tanımlı ve boş değildir", () => {
    const requiredCuratedKeys = [
      "sourceGithub",
      "sourceGitlab",
      "sourcePrivate",
      "previewFallbackLabel",
      "galleryBadge",
      "galleryHeading",
      "liveLinkLabel",
      "stackLabel",
    ] as const;

    for (const { lang, dict } of dicts) {
      for (const key of requiredCuratedKeys) {
        const value = dict.curatedWorks[key];
        expect(value, `${lang} curatedWorks.${key} eksik`).toBeDefined();
        expect(value.length, `${lang} curatedWorks.${key} boş`).toBeGreaterThan(0);
      }
    }
  });

  it("kaynak rozet etiketleri üç dilde de birbirinden farklıdır", () => {
    for (const { lang, dict } of dicts) {
      const labels = [
        dict.curatedWorks.sourceGithub,
        dict.curatedWorks.sourceGitlab,
        dict.curatedWorks.sourcePrivate,
      ];
      expect(new Set(labels).size, `${lang} rozet etiketleri çakışıyor`).toBe(3);
    }
  });

  it("contact başlığı ve logo alt metni 3 dilde i18n sözlüğünden gelir", () => {
    for (const { lang, dict } of dicts) {
      expect(dict.contact.headline1.length, `${lang} headline1`).toBeGreaterThan(0);
      expect(dict.contact.headline2.length, `${lang} headline2`).toBeGreaterThan(0);
      expect(dict.contact.logoAlt.length, `${lang} logoAlt`).toBeGreaterThan(0);
    }
  });

  it("contactForm gönderim şablonu anahtarları 3 dilde tanımlıdır", () => {
    const templateKeys = [
      "templateRequestTitle",
      "templateFromLabel",
      "templateContactLabel",
      "templateMessageLabel",
      "templateNameLabel",
      "templateDefaultMessage",
      "templateSentVia",
      "emailSubjectPrefix",
      "emailBodyTitle",
      "emailSentDateLabel",
    ] as const;

    for (const { lang, dict } of dicts) {
      for (const key of templateKeys) {
        expect(dict.contactForm[key], `${lang} contactForm.${key} eksik`).toBeDefined();
        expect(dict.contactForm[key].length, `${lang} contactForm.${key} boş`).toBeGreaterThan(0);
      }
    }
  });

  it("kurdish (Kurmanci) dictionary should contain authentic Hawar terms", () => {
    expect(kuDict.header.contact).toBe("TÊKILÎ");
    expect(kuDict.curatedWorks.caseStudyTitle).toBe("Hûrgiliyên projeyê");
    expect(kuDict.contact.sendEmail).toBe("E-POSTA BIŞÎNIN");
  });

  it("projectDetail anahtarları üç dilde eşit ve boş değildir (Spec 0036)", () => {
    const trKeys = Object.keys(trDict.projectDetail).sort();
    expect(trKeys.length, "projectDetail anahtar sayısı").toBeGreaterThan(0);
    expect(Object.keys(enDict.projectDetail).sort(), "EN anahtar farkı").toEqual(trKeys);
    expect(Object.keys(kuDict.projectDetail).sort(), "KU anahtar farkı").toEqual(trKeys);

    for (const { lang, dict } of dicts) {
      for (const key of trKeys) {
        const value = (dict.projectDetail as Record<string, string>)[key];
        expect(value, `${lang} projectDetail.${key} eksik`).toBeDefined();
        expect(value.trim().length, `${lang} projectDetail.${key} boş`).toBeGreaterThan(0);
      }
    }
  });

  it("projectDetail Türkçe değerleri detay sayfasının mevcut metinleriyle aynıdır (Spec 0036)", () => {
    expect(trDict.projectDetail).toEqual({
      back: "PROJELERE DÖN",
      project: "PROJE",
      homeLabel: "Ana sayfaya dön",
      client: "MÜŞTERİ",
      year: "YIL",
      type: "TÜR",
      technologies: "KULLANILAN TEKNOLOJİLER",
      visitSite: "SİTEYE GİT",
      sourceCode: "KAYNAK KODLARI İNCELE",
      overview: "GENEL BAKIŞ",
      next: "SIRADAKİ PROJE",
      notFoundBadge: "HATA 404",
      notFoundTitle: "Proje bulunamadı",
      notFoundText: "Aradığınız proje bu sitede yer almıyor.",
    });
  });
});
