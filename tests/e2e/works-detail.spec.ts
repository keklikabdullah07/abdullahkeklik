import { expect, test } from "@playwright/test";

test.describe("Partridge — Vaka Sayfası Küratörlü Önizleme & Galeri (Spec 0033)", () => {
  test("hero önizlemesi ve galeri görselleri 404/konsol hatası olmadan yüklenir", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const badResponses: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });
    page.on("response", (response) => {
      if (response.status() >= 400) {
        badResponses.push(`${response.status()} ${response.url()}`);
      }
    });

    await page.goto("/works/chukar-engine");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("Chukar");

    // Hero önizleme (16:10, eager)
    const heroPreview = page.locator('img[src="/projects/chukar-engine-preview.svg"]');
    await expect(heroPreview).toBeVisible();
    await expect(heroPreview).toHaveAttribute("alt", /Chukar/);

    const heroBox = await heroPreview.boundingBox();
    expect(heroBox, "hero boundingBox null olmamalı").not.toBeNull();
    expect(heroBox?.width ?? 0).toBeGreaterThan(0);
    expect(heroBox?.height ?? 0).toBeGreaterThan(0);

    await expect
      .poll(() => heroPreview.evaluate((el) => (el as HTMLImageElement).naturalWidth), {
        timeout: 15000,
        message: "hero önizlemesi yüklenmedi",
      })
      .toBeGreaterThan(0);

    // Kaynak rozeti
    await expect(page.getByText("GitHub").first()).toBeVisible();

    // Galeri bölümü
    const gallery = page.getByRole("region", { name: /Ekran Görüntüleri/i });
    await expect(gallery).toBeVisible();
    await gallery.scrollIntoViewIfNeeded();

    const galleryImages = gallery.getByRole("img");
    const galleryCount = await galleryImages.count();
    expect(galleryCount, "örnek galeri en az 2 görsel taşımalı").toBeGreaterThanOrEqual(2);

    for (let i = 0; i < galleryCount; i++) {
      const image = galleryImages.nth(i);
      await image.scrollIntoViewIfNeeded();
      await expect(image).toBeVisible();

      const alt = await image.getAttribute("alt");
      expect((alt ?? "").trim().length, `galeri #${i} alt metni`).toBeGreaterThan(0);

      const box = await image.boundingBox();
      expect(box?.width ?? 0).toBeGreaterThan(0);
      expect(box?.height ?? 0).toBeGreaterThan(0);

      await expect
        .poll(() => image.evaluate((el) => (el as HTMLImageElement).naturalWidth), {
          timeout: 15000,
          message: `galeri görseli #${i} yüklenmedi`,
        })
        .toBeGreaterThan(0);
    }

    expect(badResponses, `4xx/5xx yanıtlar: ${badResponses.join(" | ")}`).toEqual([]);
    expect(consoleErrors, `Konsol hataları: ${consoleErrors.join(" | ")}`).toEqual([]);
    expect(pageErrors, `Sayfa hataları: ${pageErrors.join(" | ")}`).toEqual([]);
  });

  test("geri navigasyon arşive döndürür", async ({ page }) => {
    await page.goto("/works/chukar-engine");

    const backLink = page.getByRole("link", { name: /ARŞİVE GERİ DÖN/i });
    await expect(backLink).toBeVisible();
    await backLink.click();

    await expect(page).toHaveURL(/#curated-works$/);
    await expect(page.getByRole("region", { name: /Seçilmiş Projeler/i })).toBeVisible();
  });

  test("galerisi olmayan projede galeri bloğu hiç render edilmez", async ({ page }) => {
    await page.goto("/works/bloodseal");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("BloodSeal");
    await expect(page.getByRole("region", { name: /Ekran Görüntüleri/i })).toHaveCount(0);

    // Önizleme yine de yüklenmiş olmalı
    const preview = page.locator('img[src="/projects/bloodseal-preview.svg"]');
    await expect(preview).toBeVisible();
    await expect
      .poll(() => preview.evaluate((el) => (el as HTMLImageElement).naturalWidth), {
        timeout: 15000,
      })
      .toBeGreaterThan(0);
  });
});
