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
  tagline: "tagline",
  description: "description",
  tags: ["TypeScript"],
  featured: false,
  ...overrides,
});

describe("Vitrin Projeleri Veri Bütünlüğü ve Küratörlü Kaynak Sözleşmesi", () => {
  it("en az 5 adet gerçek vitrin projesi tanımlanmış olmalıdır", () => {
    expect(initialProjects.length).toBeGreaterThanOrEqual(5);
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

  it("canlı veride doğrulanmamış GitLab deposu veya NDA iddiası bulunmamalıdır", () => {
    for (const project of initialProjects) {
      // Canlı vitrin yalnızca gerçekten var olan, doğrulanmış kayıtları taşır.
      expect(project.source, `${project.slug} kaynağı`).toBe("github");
      expect(project.gitlabUrl, `${project.slug} gitlabUrl olmamalı`).toBeUndefined();
      expect(project.client ?? "", `${project.slug} NDA iddiası taşımamalı`).not.toMatch(/NDA/i);
    }
  });

  it("private (Kurumsal / NDA) kayıtlar hiçbir herkese açık depo izi taşımaz", () => {
    // Canlı veride private kayıt olmak zorunda değildir; sözleşme şema düzeyinde korunur.
    for (const project of initialProjects.filter((p) => p.source === "private")) {
      expect(project.githubUrl, `${project.slug} githubUrl olmamalı`).toBeUndefined();
      expect(project.gitlabUrl, `${project.slug} gitlabUrl olmamalı`).toBeUndefined();
      expect(project.repoSlug, `${project.slug} repoSlug olmamalı`).toBeUndefined();
    }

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

  it("kurgusal veya uydurma demo URL'leri bulunmamalıdır", () => {
    for (const project of initialProjects) {
      if (project.demoUrl) {
        expect(project.demoUrl).not.toContain("omnilogistics");
        expect(project.demoUrl).not.toContain("engine.abdullahkeklik.dev");
      }
    }
  });

  it("her projenin zorunlu alanları, dili ve etiketleri eksiksiz olmalıdır", () => {
    for (const project of initialProjects) {
      expect(project.id).toBeDefined();
      expect(project.title).toBeTruthy();
      expect(project.slug).toBeTruthy();
      expect(project.tagline).toBeTruthy();
      expect(project.description).toBeTruthy();
      expect(project.tags.length).toBeGreaterThan(0);
      expect(project.discipline).toBeTruthy();
    }
  });

  it("tanımlı her önizleme görseli /projects/ ile başlar ve public/ altında gerçekten mevcuttur", () => {
    for (const project of initialProjects) {
      const preview = project.previewImage;
      // Önizleme görseli isteğe bağlıdır; tanımlıysa yolu ve dosyası doğrulanır.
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
