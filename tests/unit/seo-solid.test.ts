import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { getAllProjects, getNextProject, getProjectBySlug } from "@/services/projectService";
import { describe, expect, it, vi } from "vitest";

describe("SOLID Refactoring & ProjectService Layer", () => {
  it("getAllProjects tüm vitrin projelerini eksiksiz döner", () => {
    const projects = getAllProjects();
    expect(projects.length).toBe(2);
  });

  it("getProjectBySlug geçerli slug için doğru projeyi bulur", () => {
    const rehasyon = getProjectBySlug("rehasyon");
    expect(rehasyon).toBeDefined();
    expect(rehasyon?.title).toBe("Rehasyon");

    const nonExistent = getProjectBySlug("non-existent-slug");
    expect(nonExistent).toBeUndefined();
  });

  it("getNextProject döngüsel olarak sıradaki projeyi hesaplar", () => {
    const projects = getAllProjects();
    const firstSlug = projects[0].slug;
    const { project: nextProject, nextIndex, total } = getNextProject(firstSlug);

    expect(nextProject.slug).toBe(projects[1].slug);
    expect(nextIndex).toBe(2);
    expect(total).toBe(projects.length);

    // Son projede başa dönmeli
    const lastSlug = projects[projects.length - 1].slug;
    const { project: wrappedProject, nextIndex: wrappedIndex } = getNextProject(lastSlug);
    expect(wrappedProject.slug).toBe(projects[0].slug);
    expect(wrappedIndex).toBe(1);
  });
});

describe("SEO - Robots & Sitemap Generation", () => {
  it("robots() geçerli arama motoru kuralları ve sitemap URL'i tanımlar", () => {
    const config = robots();
    expect(config.rules).toBeDefined();
    expect(config.sitemap).toContain("/sitemap.xml");
  });

  it("sitemap() ana sayfa ve tüm vaka sayfalarını öncelikleriyle listeler", () => {
    const routes = sitemap();
    const projects = getAllProjects();

    expect(routes.length).toBe(projects.length + 1);

    const homeRoute = routes.find((r) => !r.url.includes("/works/"));
    expect(homeRoute).toBeDefined();
    expect(homeRoute?.priority).toBe(1.0);

    for (const project of projects) {
      const projectRoute = routes.find((r) => r.url.endsWith(`/works/${project.slug}`));
      expect(projectRoute).toBeDefined();
      expect(projectRoute?.priority).toBe(0.8);
    }
  });

  it("env tanımsızken sitemap ve robots URL'leri https://abdullahkeklik.com.tr ile başlar", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");

    try {
      const { SITE_URL } = await import("@/lib/site");
      const { default: freshSitemap } = await import("@/app/sitemap");
      const { default: freshRobots } = await import("@/app/robots");

      expect(SITE_URL).toBe("https://abdullahkeklik.com.tr");

      for (const route of freshSitemap()) {
        expect(route.url.startsWith("https://abdullahkeklik.com.tr")).toBe(true);
      }

      expect(String(freshRobots().sitemap).startsWith("https://abdullahkeklik.com.tr")).toBe(true);
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});
