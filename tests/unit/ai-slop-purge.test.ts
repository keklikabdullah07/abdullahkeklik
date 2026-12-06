import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const walkSync = (dir: string): string[] => {
  let results: string[] = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      results = results.concat(walkSync(fullPath));
    } else if (file.endsWith(".tsx") || file.endsWith(".ts")) {
      results.push(fullPath);
    }
  }
  return results;
};

describe("AI Slop & Cliché Purge Verification", () => {
  it("yaşayan bileşenlerde Sparkles ikonu kalmamalıdır", () => {
    const componentPaths = [
      "src/components/CuratedWorks.tsx",
      "src/components/EditorialBio.tsx",
      "src/components/EditorialHero.tsx",
      "src/components/GrandFinaleContact.tsx",
      "src/components/Header.tsx",
      "src/app/works/[slug]/page.tsx",
    ];

    for (const relPath of componentPaths) {
      const content = fs.readFileSync(path.resolve(process.cwd(), relPath), "utf-8");
      expect(content, `${relPath} Sparkles içermemeli`).not.toContain("Sparkles");
    }
  });

  it("Tüm src dizini genelinde hiçbir bileşende Sparkles, Wand, Bot gibi AI klişe ikonları bulunamaz", () => {
    const allSourceFiles = walkSync(path.join(process.cwd(), "src"));
    const forbiddenIcons = ["Sparkles", "Wand", "Bot", "Brain"];

    for (const filePath of allSourceFiles) {
      const content = fs.readFileSync(filePath, "utf-8");
      for (const icon of forbiddenIcons) {
        // Exclude schema.org googleBot definition
        if (icon === "Bot" && content.includes("googleBot")) continue;
        const hasForbiddenImport = new RegExp(`\\b${icon}\\b`).test(content);
        if (hasForbiddenImport && content.includes("lucide-react")) {
          throw new Error(
            `❌ [AI SLOP İHLALİ] ${filePath} dosyasında '${icon}' ikonu bulundu! Proje anayasası gereği yasaktır.`,
          );
        }
      }
    }
  });

  it("preloader bileşeni silinmiştir ve sahte telemetri dizgileri src içinde kalmamıştır", () => {
    expect(
      fs.existsSync(path.resolve(process.cwd(), "src/components/EditorialPreloader.tsx")),
    ).toBe(false);

    const telemetryStrings = [
      "CALIBRATING HIGH-FIDELITY SHADERS",
      "ALL SYSTEMS GO",
      "INITIALIZING ARCHITECTURAL GRID",
    ];

    for (const filePath of walkSync(path.join(process.cwd(), "src"))) {
      const content = fs.readFileSync(filePath, "utf-8");
      for (const telemetry of telemetryStrings) {
        expect(content, `${filePath} sahte telemetri içermemeli`).not.toContain(telemetry);
      }
    }
  });

  it("public/projects/*.svg önizleme görselleri yasaklı gradyan ve saf siyah/beyaz zemin içermez", () => {
    const projectsDir = path.resolve(process.cwd(), "public", "projects");
    expect(fs.existsSync(projectsDir), "public/projects dizini mevcut olmalı").toBe(true);

    const svgFiles = fs
      .readdirSync(projectsDir)
      .filter((file) => file.endsWith(".svg"))
      .map((file) => path.join(projectsDir, file));

    expect(svgFiles.length, "en az bir önizleme SVG'si olmalı").toBeGreaterThan(0);

    const bannedGradients = /<(linear|radial)Gradient/i;
    const bannedPureColors = /#(fff|ffffff|000|000000)\b/i;

    for (const filePath of svgFiles) {
      const content = fs.readFileSync(filePath, "utf-8");
      expect(content, `${filePath} gradyan içermemeli`).not.toMatch(bannedGradients);
      expect(content, `${filePath} saf siyah/beyaz içermemeli`).not.toMatch(bannedPureColors);
    }
  });

  it("Çeviri dosyalarında AI savunmacı klişe metinler yer almamalıdır", () => {
    const trPath = path.join(process.cwd(), "src/locales/tr.json");
    const enPath = path.join(process.cwd(), "src/locales/en.json");

    const tr = fs.readFileSync(trPath, "utf-8");
    const en = fs.readFileSync(enPath, "utf-8");

    expect(tr).not.toContain("Jenerik yapay zeka şablonları yerine");
    expect(tr).not.toContain("Yapay zekanın ürettiği tekdüze mor gradyanlar");
    expect(en).not.toContain("Rejecting generic AI templates");
  });
});
