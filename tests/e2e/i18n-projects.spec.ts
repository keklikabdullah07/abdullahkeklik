import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { initialProjects } from "../../src/data/projects";

/**
 * Spec 0036 — EN / KU seçiliyken vitrin, detay ve 404 sayfasında Türkçe proje metni
 * veya Türkçe arayüz etiketi kalmadığını doğrular.
 */

type Dict = Record<string, Record<string, string>>;

const readDict = (locale: "tr" | "en" | "ku"): Dict =>
  JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), `src/locales/${locale}.json`), "utf-8"),
  ) as Dict;

const TR_DICT = readDict("tr");
const EN_DICT = readDict("en");
const KU_DICT = readDict("ku");

/** Süpürülecek sözlük grupları: Türkçe değeri aktif dildekinden farklıysa yasak. */
const SWEEP_GROUPS = ["a11y", "projectDetail", "hero", "curatedWorks"] as const;

const forbiddenTurkish = (active: Dict): string[] => {
  const values = new Set<string>();

  for (const group of SWEEP_GROUPS) {
    const trGroup = TR_DICT[group] ?? {};
    const activeGroup = active[group] ?? {};
    for (const [key, trValue] of Object.entries(trGroup)) {
      if (typeof trValue !== "string") continue;
      // Aktif dilde birebir aynı metin kullanılıyorsa yasak değil (ör. "GitHub").
      if (trValue === activeGroup[key]) continue;
      values.add(trValue.trim());
    }
  }

  // Proje verisinin Türkçe tagline / description / discipline metinleri her zaman yasak.
  for (const project of initialProjects) {
    for (const field of [project.tagline, project.description, project.discipline]) {
      const trValue = field?.tr;
      if (typeof trValue === "string" && trValue.trim()) values.add(trValue.trim());
    }
  }

  return [...values];
};

/** Görünür metin düğümleri + tüm aria-label / alt / title nitelikleri (bütün, kırpılmış). */
const collectStrings = (page: import("@playwright/test").Page) =>
  page.evaluate(() => {
    const strings = new Set<string>();
    const push = (value: string | null) => {
      if (typeof value !== "string") return;
      const trimmed = value.trim();
      if (trimmed) strings.add(trimmed);
    };

    const skipped = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"]);
    for (const element of Array.from(document.body.querySelectorAll("*"))) {
      if (skipped.has(element.tagName)) continue;
      for (const node of Array.from(element.childNodes)) {
        if (node.nodeType === Node.TEXT_NODE) push(node.textContent);
      }
      for (const attribute of ["aria-label", "alt", "title"]) {
        push(element.getAttribute(attribute));
      }
    }

    return [...strings];
  });

const EN = {
  region: /Projects/i,
  rehabisTagline: "Management system for special education centres. In active use at one centre.",
  kresTagline: "Management and parent communication app for nurseries (in development)",
  rehabisDescription:
    "Student records, attendance, transport planning, report tracking and cash records in one panel. In active use at a special education and rehabilitation centre. A demo is available to organisations on request.",
  visitSite: "VISIT WEBSITE",
  dict: EN_DICT,
};

const KU = {
  region: /Proje/i,
  rehabisTagline:
    "Pergala rêveberiyê ji bo navendên perwerdehiya taybet. Navendek wê bi awayekî çalak bi kar tîne.",
  kresTagline: "Sepana rêveberiyê û têkiliya bi dêûbavan re ji bo kreşan (tê pêşxistin)",
  rehabisDescription:
    "Qeydên xwendekaran, amadebûn, plana servîsê, şopandina raporan û kase di yek panelê de. Navendeke perwerdehiya taybet û rehabîlîtasyonê wê bi awayekî çalak bi kar tîne. Ji bo saziyan demo li ser daxwazê tê vekirin.",
  visitSite: "BIÇE MALPERÊ",
  dict: KU_DICT,
};

for (const [code, strings] of [
  ["EN", EN],
  ["KU", KU],
] as const) {
  test(`${code} seçiliyken vitrin, detay ve 404 sayfası ${code} metinlerini gösterir`, async ({
    page,
  }) => {
    await page.goto("/");

    await page
      .getByRole("radiogroup", { name: /Dil seçimi/i })
      .getByRole("radio", { name: code })
      .click();

    const forbidden = forbiddenTurkish(strings.dict);

    const expectNoTurkish = async (label: string) => {
      const collected = await collectStrings(page);
      expect(collected.length, `${code} — ${label} — toplanan metin boş olmamalı`).toBeGreaterThan(
        0,
      );
      for (const value of forbidden) {
        expect(collected, `${code} — ${label} — Türkçe metin kalmamalı: "${value}"`).not.toContain(
          value,
        );
      }
    };

    // --- Vitrin ---
    const works = page.getByRole("region", { name: strings.region });
    await expect(works).toBeVisible();
    await expect(works.getByText(strings.rehabisTagline)).toBeVisible();
    await expect(works.getByText(strings.kresTagline)).toBeVisible();
    await expectNoTurkish("/");

    // Süpürme gerçekten metin topluyor ve atlama bağlantısı aktif dilde.
    expect(await collectStrings(page)).toContain(strings.dict.a11y.skipLink);

    // --- Detay: /works/rehabis ---
    await page.goto("/works/rehabis");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("Rehabis");
    await expect(
      page.getByRole("link", { name: new RegExp(strings.visitSite, "i") }),
    ).toBeVisible();
    await expect(page.getByText(strings.rehabisDescription)).toBeVisible();
    await expect(page.getByText("SİTEYE GİT")).toHaveCount(0);
    await expectNoTurkish("/works/rehabis");

    // --- Detay: /works/kresyanimda ---
    const kresResponse = await page.goto("/works/kresyanimda");
    expect(kresResponse?.status(), "/works/kresyanimda HTTP durumu").toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Kreş Yanımda");
    await expect(page.getByText(strings.kresTagline)).toBeVisible();
    await expectNoTurkish("/works/kresyanimda");

    // --- 404: /works/does-not-exist ---
    const notFoundResponse = await page.goto("/works/does-not-exist");
    expect(notFoundResponse?.status(), "/works/does-not-exist HTTP durumu").toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      strings.dict.projectDetail.notFoundTitle,
    );
    await expectNoTurkish("/works/does-not-exist");
  });
}
