import fs from "node:fs";
import path from "node:path";
import { initialProjects } from "@/data/projects";
import { describe, expect, it } from "vitest";

const VALID_SOURCES = ["github", "gitlab", "private"] as const;
const PUBLIC_DIR = path.resolve(process.cwd(), "public");

const publicPathExists = (publicSrc: string): boolean =>
  fs.existsSync(path.join(PUBLIC_DIR, publicSrc.replace(/^\//, "")));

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

  it("private (Kurumsal / NDA) projeler hiçbir herkese açık depo izi taşımaz", () => {
    const privateProjects = initialProjects.filter((p) => p.source === "private");
    expect(privateProjects.length).toBeGreaterThan(0);

    for (const project of privateProjects) {
      expect(project.githubUrl, `${project.slug} githubUrl olmamalı`).toBeUndefined();
      expect(project.gitlabUrl, `${project.slug} gitlabUrl olmamalı`).toBeUndefined();
      expect(project.repoSlug, `${project.slug} repoSlug olmamalı`).toBeUndefined();
    }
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
      expect(project.client).toBeTruthy();
      expect(project.discipline).toBeTruthy();
    }
  });

  it("her önizleme görseli /projects/ ile başlar ve public/ altında gerçekten mevcuttur", () => {
    for (const project of initialProjects) {
      const preview = project.previewImage;
      expect(preview, `${project.slug} previewImage`).toBeDefined();
      expect(preview, `${project.slug} previewImage yolu`).toMatch(/^\/projects\//);
      expect(publicPathExists(preview as string), `${preview} diskte yok`).toBe(true);
    }
  });
});
