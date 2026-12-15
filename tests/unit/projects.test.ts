import fs from "node:fs";
import path from "node:path";
import { initialProjects } from "@/data/projects";
import { getProjectSourceBadge, getPublicRepoUrl } from "@/services/projectService";
import type { Project, ProjectSource } from "@/types/project";
import { describe, expect, it } from "vitest";

const VALID_SOURCES: readonly ProjectSource[] = ["github", "gitlab", "private"];
const PUBLIC_DIR = path.resolve(process.cwd(), "public");

const publicPathExists = (publicSrc: string): boolean =>
  fs.existsSync(path.join(PUBLIC_DIR, publicSrc.replace(/^\//, "")));

/** Canlı veride olmayan kaynakları şema düzeyinde doğrulamak için sentetik kayıt. */
const synthetic = (overrides: Partial<Project>): Project => ({
  id: "proj-synthetic",
  title: "Synthetic",
  slug: "synthetic",
  category: "individual",
  source: "github",
  tagline: { tr: "tagline", en: "tagline", ku: "tagline" },
  description: { tr: "description", en: "description", ku: "description" },
  tags: ["TypeScript"],
  featured: false,
  ...overrides,
});

describe("Vitrin Projeleri Veri Bütünlüğü ve Küratörlü Kaynak Sözleşmesi", () => {
  it("vitrin tam olarak Rehabis ve Kreş Yanımda kayıtlarını bu sırayla taşır", () => {
    expect(initialProjects.map((project) => project.slug)).toEqual(["rehabis", "kresyanimda"]);
    expect(initialProjects.map((project) => project.title)).toEqual(["Rehabis", "Kreş Yanımda"]);
  });

  it("her proje geçerli bir küratörlü kaynak (github | gitlab | private) taşır", () => {
    for (const project of initialProjects) {
      expect(VALID_SOURCES, `${project.slug} kaynağı`).toContain(project.source);
    }
  });

  it("herkese açık kaynaklar doğrulanabilir depo URL'si ve repoSlug taşır", () => {
    for (const project of initialProjects) {
      if (project.source === "github") {
        expect(project.githubUrl, `${project.slug} githubUrl`).toBeDefined();
        expect(project.githubUrl).toMatch(/^https:\/\/github\.com\/[^/]+\/[^/]+$/);
        expect(project.repoSlug, `${project.slug} repoSlug`).toMatch(/^[^/]+\/[^/]+$/);
      }

      if (project.source === "gitlab") {
        expect(project.gitlabUrl, `${project.slug} gitlabUrl`).toBeDefined();
        expect(project.gitlabUrl).toMatch(/^https:\/\/gitlab\.com\/.+/);
        expect(project.repoSlug, `${project.slug} repoSlug`).toMatch(/^[^/]+\/[^/]+$/);
      }
    }
  });

  it("canlı veri yalnızca özel (private) kayıt taşır ve hiçbir depo izi bırakmaz", () => {
    for (const project of initialProjects) {
      expect(project.source, `${project.slug} kaynağı`).toBe("private");
      expect(project.githubUrl, `${project.slug} githubUrl olmamalı`).toBeUndefined();
      expect(project.gitlabUrl, `${project.slug} gitlabUrl olmamalı`).toBeUndefined();
      expect(project.repoSlug, `${project.slug} repoSlug olmamalı`).toBeUndefined();
      expect(project.client, `${project.slug} client olmamalı`).toBeUndefined();
    }
  });

  it("private kayıtlar hiçbir herkese açık depo izi taşımaz", () => {
    const privateProject = synthetic({ source: "private" });
    expect(getPublicRepoUrl(privateProject)).toBeNull();
    expect(getProjectSourceBadge(privateProject)).toBe("sourcePrivate");
  });

  it("kaynak yardımcıları github / gitlab / private için doğru sonucu verir", () => {
    const github = synthetic({
      source: "github",
      githubUrl: "https://github.com/acme/engine",
      repoSlug: "acme/engine",
    });
    const gitlab = synthetic({
      source: "gitlab",
      gitlabUrl: "https://gitlab.com/acme/engine",
      repoSlug: "acme/engine",
    });

    expect(getPublicRepoUrl(github)).toBe("https://github.com/acme/engine");
    expect(getProjectSourceBadge(github)).toBe("sourceGithub");
    expect(getPublicRepoUrl(gitlab)).toBe("https://gitlab.com/acme/engine");
    expect(getProjectSourceBadge(gitlab)).toBe("sourceGitlab");
  });

  it("her proje https bir tanıtım sitesi taşır; demo adresi veya depo adresi taşımaz", () => {
    for (const project of initialProjects) {
      expect(project.liveUrl, `${project.slug} liveUrl`).toMatch(/^https:\/\//);
      expect(project.demoUrl, `${project.slug} demoUrl olmamalı`).toBeUndefined();

      const { hostname } = new URL(project.liveUrl as string);
      expect(hostname.startsWith("demo."), `${project.slug} demo alt alan adı olmamalı`).toBe(
        false,
      );
      expect(hostname, `${project.slug} depo adresi olmamalı`).not.toBe("github.com");
      expect(hostname, `${project.slug} depo adresi olmamalı`).not.toBe("gitlab.com");
    }

    // Slug -> canlı adres eşleşmesi küratörlü kayıtla birebir aynı olmalı.
    const expectedLiveUrls: Record<string, string> = {
      rehabis: "https://rehabis.abdullahkeklik.com.tr",
      kresyanimda: "https://kresyanimda.abdullahkeklik.com.tr",
    };

    for (const project of initialProjects) {
      expect(project.liveUrl, `${project.slug} liveUrl`).toBe(expectedLiveUrls[project.slug]);
    }
  });

  it("her projenin önizleme alt metni tr/en/ku dillerinde boş olmayan metin taşır", () => {
    for (const project of initialProjects) {
      const alt = project.previewAlt;
      expect(alt, `${project.slug} previewAlt`).toBeDefined();
      if (!alt) continue;

      expect(typeof alt, `${project.slug} previewAlt nesne olmalı`).toBe("object");
      expect(alt, `${project.slug} previewAlt`).toEqual(
        expect.objectContaining({
          tr: expect.stringMatching(/\S/),
          en: expect.stringMatching(/\S/),
          ku: expect.stringMatching(/\S/),
        }),
      );
    }
  });

  it("Kreş Yanımda vitrin etiketi uygulamanın geliştiriliyor olduğunu belirtir", () => {
    const kres = initialProjects.find((project) => project.slug === "kresyanimda");
    expect(kres, "kresyanimda kaydı bulunmalı").toBeDefined();
    expect(kres?.tagline.tr ?? "").toContain("geliştiriliyor");
  });

  it("her projenin zorunlu alanları, dili ve etiketleri eksiksiz olmalıdır", () => {
    for (const project of initialProjects) {
      expect(project.id).toBeDefined();
      expect(project.title).toBeTruthy();
      expect(project.slug).toBeTruthy();
      expect(project.tagline.tr).toBeTruthy();
      expect(project.description.tr).toBeTruthy();
      expect(project.tags.length).toBeGreaterThan(0);
      expect(project.discipline?.tr).toBeTruthy();
      expect(project.language).toBeTruthy();
      expect(project.year).toBeTruthy();
      expect(project.featured).toBe(true);
    }
  });

  it("tanımlı her önizleme görseli /projects/ ile başlar ve public/ altında gerçekten mevcuttur", () => {
    for (const project of initialProjects) {
      const preview = project.previewImage;
      expect(preview, `${project.slug} previewImage tanımlı olmalı`).toBeDefined();
      if (!preview) continue;
      expect(preview, `${project.slug} previewImage yolu`).toMatch(/^\/projects\//);
      expect(publicPathExists(preview), `${preview} diskte yok`).toBe(true);
    }
  });

  it("her galeri görseli /projects/ ile başlar ve public/ altında gerçekten mevcuttur", () => {
    for (const project of initialProjects) {
      for (const item of project.gallery ?? []) {
        expect(item.src, `${project.slug} galeri yolu`).toMatch(/^\/projects\//);
        expect(publicPathExists(item.src), `${item.src} diskte yok`).toBe(true);
      }
    }
  });
});

describe("Spec 0036 — proje metinleri üç dilde (TR / EN / KU)", () => {
  const LOCALES = ["tr", "en", "ku"] as const;

  it("her proje tagline, description ve discipline alanlarında üç dilde boş olmayan metin taşır", () => {
    for (const project of initialProjects) {
      for (const field of ["tagline", "description", "discipline"] as const) {
        const value = project[field];
        expect(value, `${project.slug} ${field} tanımlı olmalı`).toBeDefined();

        for (const locale of LOCALES) {
          const text = value?.[locale] ?? "";
          expect(text.trim().length, `${project.slug} ${field}.${locale} boş`).toBeGreaterThan(0);
        }
      }
    }
  });

  it("Rehabis vitrin satırı aktif kullanımı Türkçe tagline içinde söyler", () => {
    const rehabis = initialProjects.find((project) => project.slug === "rehabis");
    expect(rehabis, "rehabis kaydı bulunmalı").toBeDefined();
    expect(rehabis?.tagline.tr ?? "").toContain("aktif olarak kullanılıyor");
  });
});
