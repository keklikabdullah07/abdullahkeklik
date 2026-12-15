import { expect, test } from "@playwright/test";

/**
 * Spec 0036 — EN / KU seçiliyken vitrin ve detay sayfasında Türkçe proje metni
 * veya Türkçe arayüz etiketi kalmadığını doğrular.
 */

const TR_REHABIS_TAGLINE =
  "Özel eğitim merkezleri için yönetim sistemi. Bir merkez tarafından aktif olarak kullanılıyor.";
const TR_KRES_TAGLINE = "Kreşler için yönetim ve veli iletişim uygulaması (geliştiriliyor)";

const EN = {
  region: /Projects/i,
  rehabisTagline: "Management system for special education centres. In active use at one centre.",
  kresTagline: "Management and parent communication app for nurseries (in development)",
  rehabisDescription:
    "Student records, attendance, transport planning, report tracking and cash flow in one panel. In active use at a special education and rehabilitation centre. A demo is available to organisations on request.",
  visitSite: "VISIT WEBSITE",
};

const KU = {
  region: /Proje/i,
  rehabisTagline:
    "Pergala rêveberiyê ji bo navendên perwerdehiya taybet. Navendek wê bi awayekî çalak bi kar tîne.",
  kresTagline: "Sepana rêveberî û têkiliya bi dêûbavan re ji bo kreşan (tê pêşxistin)",
  rehabisDescription:
    "Qeydên xwendekaran, amadebûn, plana servîsê, şopandina raporan û kase di yek panelê de. Navendeke perwerdehiya taybet û rehabîlîtasyonê wê bi awayekî çalak bi kar tîne. Ji bo saziyan demo li ser daxwazê tê vekirin.",
  visitSite: "BIÇE MALPERÊ",
};

for (const [code, strings] of [
  ["EN", EN],
  ["KU", KU],
] as const) {
  test(`${code} seçiliyken vitrin ve detay sayfası ${code} proje metinlerini gösterir`, async ({
    page,
  }) => {
    await page.goto("/");

    await page
      .getByRole("radiogroup", { name: /Dil seçimi/i })
      .getByRole("radio", { name: code })
      .click();

    // Vitrin: her iki projenin aktif dildeki tagline'ı görünür, Türkçe tagline kalmaz.
    const works = page.getByRole("region", { name: strings.region });
    await expect(works).toBeVisible();
    await expect(works.getByText(strings.rehabisTagline)).toBeVisible();
    await expect(works.getByText(strings.kresTagline)).toBeVisible();
    await expect(works.getByText(TR_REHABIS_TAGLINE)).toHaveCount(0);
    await expect(works.getByText(TR_KRES_TAGLINE)).toHaveCount(0);

    // Detay sayfası: etiket ve açıklama aktif dilde, Türkçe etiket kalmaz.
    await page.goto("/works/rehabis");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("Rehabis");
    await expect(
      page.getByRole("link", { name: new RegExp(strings.visitSite, "i") }),
    ).toBeVisible();
    await expect(page.getByText(strings.rehabisDescription)).toBeVisible();
    await expect(page.getByText("SİTEYE GİT")).toHaveCount(0);
  });
}
