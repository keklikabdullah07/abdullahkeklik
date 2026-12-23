import fs from "node:fs";
import path from "node:path";
import { generateMetadata } from "@/app/works/[slug]/page";
import { resolveLocalizedAlt } from "@/components/ProjectPreview";
import { initialProjects } from "@/data/projects";
import { getProjectSourceBadge, getPublicRepoUrl } from "@/services/projectService";
import type { Project, ProjectSource } from "@/types/project";
import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";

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
  it("vitrin tam olarak Rehasyon ve Kreş Yanımda kayıtlarını bu sırayla taşır", () => {
    expect(initialProjects.map((project) => project.slug)).toEqual(["rehasyon", "kresyanimda"]);
    expect(initialProjects.map((project) => project.title)).toEqual(["Rehasyon", "Kreş Yanımda"]);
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
      rehasyon: "https://rehasyon.com",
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

  it("Rehasyon vitrin satırı aktif kullanımı Türkçe tagline içinde söyler", () => {
    const rehasyon = initialProjects.find((project) => project.slug === "rehasyon");
    expect(rehasyon, "rehasyon kaydı bulunmalı").toBeDefined();
    expect(rehasyon?.tagline.tr ?? "").toContain("aktif olarak kullanılıyor");
  });
});

describe("Spec 0038 — Rehasyon ad değişikliği ve anlatım bölümleri", () => {
  const rehasyon = initialProjects.find((project) => project.slug === "rehasyon");

  it("yeni kimlik alanlarını taşır ve eski ad görünür veride kalmaz", () => {
    expect(rehasyon?.id).toBe("proj-rehasyon");
    expect(JSON.stringify(initialProjects)).not.toMatch(/rehabis/i);
  });

  it("eski proje adresi kalıcı olarak yenisine yönlenir", async () => {
    expect(await nextConfig.redirects?.()).toContainEqual({
      source: "/works/rehabis",
      destination: "/works/rehasyon",
      permanent: true,
    });
  });

  it("beş bölümü sırayla ve her metni üç dilde taşır", () => {
    const sections = rehasyon?.sections ?? [];
    expect(sections.map((section) => section.id)).toEqual([
      "problem",
      "features",
      "roles",
      "decisions",
      "status",
    ]);

    const texts = sections.flatMap((section) => [
      section.heading,
      ...(section.body ? [section.body] : []),
      ...(section.items ?? []).flatMap((item) => [...(item.title ? [item.title] : []), item.text]),
    ]);
    for (const text of texts) {
      for (const locale of ["tr", "en", "ku"] as const) {
        expect(text[locale].trim().length, `${text.tr} (${locale})`).toBeGreaterThan(0);
      }
    }
  });

  it("en çok 3 ek görsel alır; tanımlı her görsel diskte vardır ve alt metinlidir", () => {
    const images = (rehasyon?.sections ?? []).flatMap((section) => section.image ?? []);
    expect(images.length).toBe(3);
    for (const image of images) {
      expect(publicPathExists(image.src), `${image.src} diskte yok`).toBe(true);
      expect(fs.statSync(path.join(PUBLIC_DIR, image.src)).size).toBeLessThan(150 * 1024);
      expect(resolveLocalizedAlt(image.alt, "ku")).toBeTruthy();
      expect(image.caption.tr).toContain("örnek verilerle");
      expect(image.caption.en).toContain("sample data");
      expect(image.caption.ku).toContain("daneyên nimûne");
    }
  });

  it("paylaşım görseli yeni kapaktır", async () => {
    const metadata = await generateMetadata({ params: Promise.resolve({ slug: "rehasyon" }) });
    expect(JSON.stringify(metadata.openGraph)).toContain("/projects/rehasyon-preview.webp");
  });

  it("Kreş Yanımda anlatım bölümü taşımaz", () => {
    const kres = initialProjects.find((project) => project.slug === "kresyanimda");
    expect(kres?.sections).toBeUndefined();
  });
});
