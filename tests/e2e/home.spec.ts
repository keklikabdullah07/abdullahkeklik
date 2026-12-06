import { expect, test } from "@playwright/test";

test.describe("Partridge — Müşteri Odaklı Ana Sayfa (Spec 0032)", () => {
  test("sayfa preloader olmadan açılır, 4 bölüm görünür ve konsol hatası üretmez", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    await page.goto("/");

    // AC-2: preloader / kilit yok — H1 anında görünür olmalı
    const mainHeading = page.getByRole("heading", { level: 1 });
    await expect(mainHeading).toBeVisible({ timeout: 10000 });
    await expect(mainHeading).toContainText("ABDULLAH");
    await expect(mainHeading).toContainText("KEKLİK");
    await expect(page.getByText(/EDİTORYAL KILAVUZ/i)).toHaveCount(0);

    // AC-3: Header — 3 nav linki + dil seçici
    const primaryNav = page.getByRole("navigation", { name: /Ana gezinme/i });
    await expect(primaryNav).toBeVisible();
    await expect(primaryNav.getByRole("link", { name: "İŞLER" })).toBeVisible();
    await expect(primaryNav.getByRole("link", { name: "HAKKIMDA" })).toBeVisible();
    await expect(primaryNav.getByRole("link", { name: "İLETİŞİM" })).toBeVisible();
    await expect(primaryNav.getByRole("link", { name: "İŞLER" })).toHaveAttribute("href", "#works");
    await expect(primaryNav.getByRole("link", { name: "HAKKIMDA" })).toHaveAttribute(
      "href",
      "#about",
    );
    await expect(primaryNav.getByRole("link", { name: "İLETİŞİM" })).toHaveAttribute(
      "href",
      "#contact",
    );

    const languageSwitcher = page.getByRole("radiogroup", {
      name: /Dil seçimi/i,
    });
    await expect(languageSwitcher).toBeVisible();
    await expect(languageSwitcher.getByRole("radio", { name: "TR" })).toBeVisible();
    await expect(languageSwitcher.getByRole("radio", { name: "EN" })).toBeVisible();
    await expect(languageSwitcher.getByRole("radio", { name: "KU" })).toBeVisible();

    // AC-8: 4 bölüm görünür ve gerçekten boyutlu
    const hero = page.locator("main > section").first();
    const works = page.locator("#curated-works");
    const about = page.locator("#about");
    const contact = page.locator("#contact");

    for (const section of [hero, works, about, contact]) {
      await expect(section).toBeVisible();
      const box = await section.boundingBox();
      expect(box, "bölüm boundingBox null olmamalı").not.toBeNull();
      expect(box?.width ?? 0).toBeGreaterThan(0);
      expect(box?.height ?? 0).toBeGreaterThan(0);
    }

    // #works çapası Header nav hedefi olarak mevcut olmalı
    await expect(page.locator("#works")).toBeVisible();

    // İletişim formu erişilebilir (getByLabel)
    await expect(page.getByLabel(/AD SOYAD/i)).toBeVisible();
    await expect(page.getByLabel(/E-POSTA VEYA TELEFON/i)).toBeVisible();
    await expect(page.getByLabel(/PROJE NOTU/i)).toBeVisible();

    // AC-6: birincil kanallar WhatsApp + E-posta
    await expect(page.getByRole("link", { name: /WhatsApp/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /E-POSTA GÖNDER/i })).toBeVisible();

    // Sıfır konsol / sayfa hatası
    expect(consoleErrors, `Konsol hataları: ${consoleErrors.join(" | ")}`).toEqual([]);
    expect(pageErrors, `Sayfa hataları: ${pageErrors.join(" | ")}`).toEqual([]);
  });

  test("dil seçici çalışır ve EN seçildiğinde nav etiketleri değişir", async ({ page }) => {
    await page.goto("/");

    const languageSwitcher = page.getByRole("radiogroup", { name: /Dil seçimi/i });
    await languageSwitcher.getByRole("radio", { name: "EN" }).click();

    const primaryNav = page.getByRole("navigation", { name: /Primary navigation/i });
    await expect(primaryNav.getByRole("link", { name: "WORKS" })).toBeVisible();
    await expect(primaryNav.getByRole("link", { name: "ABOUT" })).toBeVisible();
    await expect(primaryNav.getByRole("link", { name: "CONTACT" })).toBeVisible();
  });

  test("/works/[slug] vaka sayfasına gezinme temiz çalışır", async ({ page }) => {
    await page.goto("/");

    const firstCaseStudy = page.locator('#curated-works a[href^="/works/"]').first();
    await expect(firstCaseStudy).toBeVisible();
    const href = await firstCaseStudy.getAttribute("href");
    expect(href).toMatch(/^\/works\/.+/);

    await firstCaseStudy.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /ARŞİVE GERİ DÖN/i })).toBeVisible();
  });
});
