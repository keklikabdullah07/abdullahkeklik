import fs from "node:fs";
import path from "node:path";
import { EditorialBio } from "@/components/EditorialBio";
import enDict from "@/locales/en.json";
import kuDict from "@/locales/ku.json";
import trDict from "@/locales/tr.json";
import { describe, expect, it } from "vitest";

const bioSource = fs.readFileSync(
  path.resolve(process.cwd(), "src/components/EditorialBio.tsx"),
  "utf-8",
);

describe("EditorialBio Component (Spec 0032 — tek About & Expertise bölümü)", () => {
  it("EditorialBio bileşeni geçerli bir React bileşen fonksiyonudur", () => {
    expect(typeof EditorialBio).toBe("function");
  });

  it("bileşen tek bir section#about olarak render edilir", () => {
    const sectionMatches = bioSource.match(/<section/g) ?? [];
    expect(sectionMatches).toHaveLength(1);
    expect(bioSource).toMatch(/<section\s+id="about"/);
  });

  it("manifesto uzmanlık özeti bio bölümüne katılmıştır", () => {
    expect(bioSource).toContain("t.bio.expertiseBadge");
    expect(bioSource).toContain("t.bio.expertiseTitle");
    // Disiplin başlıkları dinamik anahtarla locale'den okunur
    expect(bioSource).toContain("t.bio[disc.titleKey]");
    expect(bioSource).toContain("t.bio[disc.subtitleKey]");
    for (const key of [
      "discipline1Title",
      "discipline2Title",
      "discipline3Title",
      "discipline4Title",
    ]) {
      expect(bioSource, `${key} tanımı eksik`).toContain(`"${key}"`);
    }
    // Eski manifesto bileşeni import edilmemeli
    expect(bioSource).not.toContain("TypographicManifesto");
  });

  it("bileşende kod gömülü Türkçe metin yoktur — tüm metinler locale'den gelir", () => {
    const referencedKeys = [...bioSource.matchAll(/t\.bio\.([A-Za-z0-9]+)/g)].map((m) => m[1]);
    expect(referencedKeys.length).toBeGreaterThan(0);

    for (const key of referencedKeys) {
      for (const [lang, dict] of [
        ["TR", trDict],
        ["EN", enDict],
        ["KU", kuDict],
      ] as const) {
        const value = (dict.bio as Record<string, string>)[key];
        expect(value, `${lang} bio.${key} eksik`).toBeDefined();
        expect(value.length, `${lang} bio.${key} boş`).toBeGreaterThan(0);
      }
    }
  });
});
