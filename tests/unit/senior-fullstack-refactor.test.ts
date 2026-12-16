import fs from "node:fs";
import path from "node:path";
import en from "@/locales/en.json";
import ku from "@/locales/ku.json";
import tr from "@/locales/tr.json";
import { describe, expect, it } from "vitest";

describe("Senior Full-Stack Refactor & Yellow Dot Purge (SPEC-0025 + Spec 0032)", () => {
  it("yaşayan bileşenlerde yapay sarı/kehribar ve animasyonlu durum noktası bulunmamalıdır", () => {
    const componentsToCheck = [
      "src/components/CuratedWorks.tsx",
      "src/components/EditorialBio.tsx",
      "src/components/EditorialHero.tsx",
      "src/components/GrandFinaleContact.tsx",
      "src/components/Header.tsx",
      "src/app/works/[slug]/page.tsx",
      "src/components/ProjectDetailView.tsx",
    ];

    for (const relPath of componentsToCheck) {
      const fullPath = path.resolve(process.cwd(), relPath);
      const content = fs.readFileSync(fullPath, "utf-8");

      // bg-amber dekoratif noktalar temizlenmiş olmalı
      expect(content, `${relPath} amber nokta`).not.toMatch(/rounded-full bg-amber/);
      // animate-pulse durum noktaları temizlenmiş olmalı
      expect(content, `${relPath} animate-pulse`).not.toMatch(
        /rounded-full bg-primary animate-pulse/,
      );
    }
  });

  it("Header'da canlı durum noktası yoktur, marka kilidi monogram görseliyle korunur", () => {
    const headerPath = path.resolve(process.cwd(), "src/components/Header.tsx");
    const content = fs.readFileSync(headerPath, "utf-8");

    expect(content).not.toMatch(/rounded-full bg-primary animate-pulse/);
    // Spec 0032: sahte durum noktası tamamen kaldırıldı
    expect(content).not.toMatch(/rounded-full bg-primary/);
    expect(content).toContain("logo-monogram-ar.png");
    expect(content).toContain("ABDULLAH KEKLİK");
  });

  it("EditorialHero'da Abdullah KEKLİK. imza noktası yerinde durmalıdır", () => {
    const heroPath = path.resolve(process.cwd(), "src/components/EditorialHero.tsx");
    const content = fs.readFileSync(heroPath, "utf-8");

    // İmza bitiş noktası
    expect(content).toMatch(/rounded-full bg-primary ml-2\.5/);
  });

  it("Dil dosyaları (TR, EN, KU) sade ve doğru full-stack konumlanmasına sahip olmalıdır (Spec 0034)", () => {
    // TR
    expect(tr.header.discipline).toBe("FULL-STACK GELİŞTİRİCİ");
    expect(tr.hero.quote).toBe("Kurumlar için web ve mobil uygulamalar geliştiriyorum.");
    expect(tr.bio.title).toBe("Hakkımda");

    // EN
    expect(en.header.discipline).toBe("FULL-STACK DEVELOPER");
    expect(en.hero.quote).toBe("I build web and mobile applications for organisations.");
    expect(en.bio.title).toBe("About me");

    // KU (Kurmanci)
    expect(ku.header.discipline).toBe("PÊŞDEBIRÊ FULL-STACK");
    expect(ku.hero.quote).toBe("Ez ji bo saziyan sepanên web û mobîl pêş dixim.");
    expect(ku.bio.title).toBe("Derbarê min");
  });

  it("manifesto namespace'i Spec 0032 ile kaldırılmıştır", () => {
    for (const [lang, dict] of [
      ["TR", tr],
      ["EN", en],
      ["KU", ku],
    ] as const) {
      expect(dict, `${lang} manifesto kalmamalı`).not.toHaveProperty("manifesto");
    }
  });
});
