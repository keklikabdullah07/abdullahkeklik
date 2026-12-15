import fs from "node:fs";
import path from "node:path";
import { generateStaticParams } from "@/app/works/[slug]/page";
import { resolveLocalizedAlt, resolvePreviewAlt } from "@/components/ProjectPreview";
import { initialProjects } from "@/data/projects";
import { describe, expect, it } from "vitest";

const PUBLIC_DIR = path.resolve(process.cwd(), "public");

const publicPathExists = (publicSrc: string): boolean =>
  fs.existsSync(path.join(PUBLIC_DIR, publicSrc.replace(/^\//, "")));

describe("Projects Detail & Case Study", () => {
  it("generateStaticParams tüm projelerin slug'larını statik olarak üretir", async () => {
    const params = await generateStaticParams();
    expect(params).toHaveLength(initialProjects.length);
    expect(params.map((p) => p.slug)).toEqual(initialProjects.map((p) => p.slug));
  });

  it("hiçbir proje doğrulanmamış iddia alanı taşımaz", () => {
    for (const project of initialProjects) {
      expect(project.slug).toBeDefined();
      expect(project.slug.length).toBeGreaterThan(0);

      // Bu alanlar şemadan kaldırıldı; veride de bulunmamalıdır.
      const record = project as unknown as Record<string, unknown>;
      for (const field of ["highlightMetric", "challenge", "solution", "impact", "deliverables"]) {
        expect(record[field], `${project.slug} ${field} olmamalı`).toBeUndefined();
      }
    }
  });

  it("tüm slug'lar benzersiz ve URL dostudur", () => {
    const slugs = initialProjects.map((p) => p.slug);
    const uniqueSlugs = new Set(slugs);
    expect(uniqueSlugs.size).toBe(slugs.length);

    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("her projenin önizleme alt metni (previewAlt) üç dilde boş değildir", () => {
    for (const project of initialProjects) {
      for (const locale of ["tr", "en", "ku"] as const) {
        const alt = resolvePreviewAlt(project, locale);
        expect(alt, `${project.slug} previewAlt (${locale})`).toBeTruthy();
        expect(alt.trim().length, `${project.slug} previewAlt (${locale}) boş`).toBeGreaterThan(0);
      }
    }
  });

  it("galeri görsellerinin tamamı public/ altında mevcuttur ve anlamlı alt metin taşır", () => {
    // Galeri isteğe bağlıdır; tanımlı her görsel diskte var olmalı ve alt metin taşımalıdır.
    const withGallery = initialProjects.filter((p) => (p.gallery?.length ?? 0) > 0);

    for (const project of withGallery) {
      for (const item of project.gallery ?? []) {
        expect(item.src, `${project.slug} galeri yolu`).toMatch(/^\/projects\//);
        expect(publicPathExists(item.src), `${item.src} diskte yok`).toBe(true);

        // alt: düz metin veya üç dilli nesne — her dilde boş olmamalı.
        for (const locale of ["tr", "en", "ku"] as const) {
          const alt = resolveLocalizedAlt(item.alt, locale);
          expect(alt, `${item.src} alt metni (${locale}) boş`).toBeTruthy();
          expect((alt ?? "").trim().length).toBeGreaterThan(0);
        }
      }
    }
  });
});
