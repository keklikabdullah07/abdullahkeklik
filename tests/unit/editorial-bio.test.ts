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

  it("bio bölümü yalın bir yapı taşır: künye, başlık, tanıtım ve düz teknoloji listesi (Spec 0034)", () => {
    expect(bioSource).toContain("t.bio.sectionBadge");
    expect(bioSource).toContain("t.bio.title");
    expect(bioSource).toContain("t.bio.intro");
    expect(bioSource).toContain("t.bio.stackTitle");
    // Yığın başlığı h3 olmalı
    expect(bioSource).toMatch(/<h3[\s\S]*?\{t\.bio\.stackTitle\}/);

    // Tek ve düz bir chip listesi
    for (const chip of [
      "TypeScript",
      "React",
      "Next.js",
      "React Native",
      "Node.js",
      "NestJS",
      "PostgreSQL",
      "C#",
      ".NET",
      "Angular",
    ]) {
      expect(bioSource, `${chip} çip eksik`).toContain(`"${chip}"`);
    }

    // Spec 0034: disiplin / prensip / kilometre taşı / alıntı / anlatı kaldırıldı
    for (const removed of ["discipline", "principle", "milestone", "t.bio.quote", "narrative"]) {
      expect(bioSource, `${removed} kalmamalı`).not.toContain(removed);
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
