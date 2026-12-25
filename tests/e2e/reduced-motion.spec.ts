import { type Locator, expect, test } from "@playwright/test";

/**
 * Playwright'in toBeVisible() kontrolü opaklığı yok sayar.
 * Bu yardımcı, öğenin ve tüm ataşlarının hesaplanmış opaklıklarının
 * çarpımını döner; etkin opaklık 1 ise öğe gerçekten görünür.
 */
const effectiveOpacity = async (locator: Locator): Promise<number> =>
  locator.evaluate((element) => {
    let product = 1;
    let node: HTMLElement | null = element as HTMLElement;
    while (node) {
      const value = Number.parseFloat(window.getComputedStyle(node).opacity);
      product *= Number.isNaN(value) ? 1 : value;
      node = node.parentElement;
    }
    return product;
  });

const expectEffectiveOpacity = async (locator: Locator, expected: number) => {
  await expect.poll(async () => effectiveOpacity(locator), { timeout: 10000 }).toBe(expected);
};

const collectErrors = (page: import("@playwright/test").Page) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => {
    pageErrors.push(error.message);
  });
  return { consoleErrors, pageErrors };
};

test.describe("Partridge — Hareket Azaltma Görünürlüğü (Spec 0039)", () => {
  test("hareket azaltma açıkken açılan bölümler gerçekten görünür ve hata üretmez", async ({
    page,
  }) => {
    const { consoleErrors, pageErrors } = collectErrors(page);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const projectsHeading = page.getByRole("heading", { name: "Projeler", exact: true });
    const aboutHeading = page.getByRole("heading", { name: "Hakkımda", exact: true });
    const contactHeadline = page.getByRole("heading", { name: /BİRLİKTE/ });
    const whatsappLink = page.getByRole("link", { name: /WhatsApp/i });
    const emailLink = page.getByRole("link", { name: "E-POSTA GÖNDER" });
    const nameField = page.getByLabel(/AD SOYAD/i);

    for (const target of [
      projectsHeading,
      aboutHeading,
      contactHeadline,
      whatsappLink,
      emailLink,
      nameField,
    ]) {
      await target.scrollIntoViewIfNeeded();
      await expectEffectiveOpacity(target, 1);
    }

    expect(consoleErrors, `Konsol hataları: ${consoleErrors.join(" | ")}`).toEqual([]);
    expect(pageErrors, `Sayfa hataları: ${pageErrors.join(" | ")}`).toEqual([]);
  });

  test("hareket azaltma kapalıyken kaydırma-reveal animasyonu çalışır ve hata üretmez", async ({
    page,
  }) => {
    const { consoleErrors, pageErrors } = collectErrors(page);

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");

    const emailLink = page.getByRole("link", { name: "E-POSTA GÖNDER" });

    // Kaydırmadan önce bölüm henüz gizli (etkin opaklık < 1)
    expect(await effectiveOpacity(emailLink)).toBeLessThan(1);

    await emailLink.scrollIntoViewIfNeeded();
    await expectEffectiveOpacity(emailLink, 1);

    expect(consoleErrors, `Konsol hataları: ${consoleErrors.join(" | ")}`).toEqual([]);
    expect(pageErrors, `Sayfa hataları: ${pageErrors.join(" | ")}`).toEqual([]);
  });
});
