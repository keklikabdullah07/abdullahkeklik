import { ProjectPreview, resolvePreviewAlt } from "@/components/ProjectPreview";
import { ProjectSourceBadge } from "@/components/ProjectSourceBadge";
import trDict from "@/locales/tr.json";
import type { Project } from "@/types/project";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

const baseProject: Project = {
  id: "proj-test",
  title: "Chukar High-Speed Engine",
  slug: "chukar-engine",
  category: "individual",
  source: "github",
  tagline: { tr: "Test tagline", en: "Test tagline", ku: "Test tagline" },
  description: { tr: "Test description", en: "Test description", ku: "Test description" },
  tags: ["Rust"],
  featured: true,
  client: "Açık Kaynak Çekirdek",
  discipline: {
    tr: "Sistem Mimarisi",
    en: "System Architecture",
    ku: "Mîmariya Sîstemê",
  },
};

const render = (element: Parameters<typeof renderToStaticMarkup>[0]): string =>
  renderToStaticMarkup(element);

describe("ProjectPreview", () => {
  it("previewImage tanımlıysa alt metinli bir <img> render eder", () => {
    const project: Project = {
      ...baseProject,
      previewImage: "/projects/chukar-engine-preview.svg",
      previewAlt: "Chukar Engine önizlemesi",
    };

    const html = render(createElement(ProjectPreview, { project }));

    expect(html).toContain("<img");
    expect(html).toContain('src="/projects/chukar-engine-preview.svg"');
    expect(html).toContain('alt="Chukar Engine önizlemesi"');
    expect(html).not.toContain('role="img"');
  });

  it("previewImage yoksa kırık görsel yerine tipografik geri dönüş yüzeyi çizer", () => {
    const html = render(createElement(ProjectPreview, { project: baseProject }));

    expect(html).not.toContain("<img");
    expect(html).toContain('role="img"');
    expect(html).toContain(`aria-label="${resolvePreviewAlt(baseProject, "tr")}"`);
    expect(html).toContain(trDict.curatedWorks.previewFallbackLabel);
    // Baş harfler + başlık fallback yüzeyinde bulunmalı
    expect(html).toContain("CH");
    expect(html).toContain(baseProject.title);
  });

  it("hero varyantı eager yükleme kullanır", () => {
    const project: Project = {
      ...baseProject,
      previewImage: "/projects/chukar-engine-preview.svg",
    };

    const html = render(
      createElement(ProjectPreview, { project, variant: "hero", priority: true }),
    );

    expect(html).toContain('loading="eager"');
  });

  it("resolvePreviewAlt üç dilli nesne, düz metin ve türetilmiş başlığı çözer", () => {
    expect(
      resolvePreviewAlt(
        { ...baseProject, previewAlt: { tr: "TR alt", en: "EN alt", ku: "KU alt" } },
        "ku",
      ),
    ).toBe("KU alt");
    expect(resolvePreviewAlt({ ...baseProject, previewAlt: "Düz metin" }, "en")).toBe("Düz metin");
    // discipline artık üç dilli: türetilmiş alt metin aktif dili kullanır.
    expect(resolvePreviewAlt(baseProject, "en")).toBe(
      `${baseProject.title} — ${baseProject.discipline?.en}`,
    );
    expect(resolvePreviewAlt(baseProject, "ku")).toBe(
      `${baseProject.title} — ${baseProject.discipline?.ku}`,
    );
  });
});

describe("ProjectSourceBadge", () => {
  it("github, gitlab ve private için yerelleştirilmiş etiket render eder", () => {
    const github = render(createElement(ProjectSourceBadge, { source: "github" }));
    const gitlab = render(createElement(ProjectSourceBadge, { source: "gitlab" }));
    const priv = render(createElement(ProjectSourceBadge, { source: "private" }));

    expect(github).toContain(trDict.curatedWorks.sourceGithub);
    expect(gitlab).toContain(trDict.curatedWorks.sourceGitlab);
    expect(priv).toContain(trDict.curatedWorks.sourcePrivate);

    // Üç etiket birbirinden farklı olmalı (kaynak ayrımı görünür)
    const labels = new Set([github, gitlab, priv]);
    expect(labels.size).toBe(3);
  });

  it("dekoratif ikon aria-hidden taşır", () => {
    const html = render(createElement(ProjectSourceBadge, { source: "private" }));
    expect(html).toContain('aria-hidden="true"');
  });
});
