import { expect, test } from "@playwright/test";

test.describe("Partridge — Proje Sayfası (Spec 0034)", () => {
  test("proje sayfası geri dönüş önizlemesiyle açılır ve konsol/4xx hatası üretmez", async ({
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

    await page.goto("/works/rehabis");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("Rehabis");

    // Hero önizleme: tanıtım sitesinin ekran görüntüsü (<img>).
    const heroPreview = page.locator("main img").first();
    await expect(heroPreview).toBeVisible();

    const alt = await heroPreview.getAttribute("alt");
    expect((alt ?? "").trim().length, "hero önizlemesi alt metni").toBeGreaterThan(0);
    await expect
      .poll(() => heroPreview.evaluate((element) => (element as HTMLImageElement).naturalWidth), {
        message: "hero naturalWidth",
      })
      .toBeGreaterThan(0);

    const heroBox = await heroPreview.boundingBox();
    expect(heroBox, "hero boundingBox null olmamalı").not.toBeNull();
    expect(heroBox?.width ?? 0).toBeGreaterThan(0);
    expect(heroBox?.height ?? 0).toBeGreaterThan(0);

    // Kaynak rozeti
    await expect(page.getByText("Özel proje").first()).toBeVisible();

    // Tanıtım sitesi bağlantısı
    await expect(page.getByRole("link", { name: /SİTEYE GİT/i })).toHaveAttribute(
      "href",
      "https://rehabis.abdullahkeklik.com.tr",
    );

    expect(badResponses, `4xx/5xx yanıtlar: ${badResponses.join(" | ")}`).toEqual([]);
    expect(consoleErrors, `Konsol hataları: ${consoleErrors.join(" | ")}`).toEqual([]);
    expect(pageErrors, `Sayfa hataları: ${pageErrors.join(" | ")}`).toEqual([]);
  });

  test("silinen projeler (/works/chukar-engine, /works/kidscare) 404 döndürür", async ({
    page,
  }) => {
    for (const slug of [
      "chukar-engine",
      "kidscare",
      "moi-special",
      "wecan",
      "ismailportfoy",
      "bloodseal",
    ]) {
      const response = await page.goto(`/works/${slug}`);
      expect(response?.status(), `${slug} 404 olmalı`).toBe(404);
    }

    // 404 yüzeyi: sade başlık, açıklama ve projelere dönüş bağlantısı.
    await expect(page.getByRole("heading", { level: 1, name: /Proje bulunamadı/i })).toBeVisible();
    await expect(page.getByText("Aradığınız proje bu sitede yer almıyor.")).toBeVisible();
    await expect(page.getByRole("link", { name: /PROJELERE DÖN/i })).toBeVisible();
  });

  test("geri navigasyon projelere döndürür", async ({ page }) => {
    await page.goto("/works/rehabis");

    const backLink = page.getByRole("link", { name: /PROJELERE DÖN/i });
    await expect(backLink).toBeVisible();
    await backLink.click();

    await expect(page).toHaveURL(/#curated-works$/);
    await expect(page.getByRole("region", { name: /Projeler/i })).toBeVisible();
  });

  test("galerisi olmayan projede galeri bloğu hiç render edilmez", async ({ page }) => {
    await page.goto("/works/kresyanimda");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("Kreş Yanımda");
    await expect(page.getByRole("region", { name: /Ekran Görüntüleri/i })).toHaveCount(0);

    // Önizleme yüzeyi yine de görünür ve boyutlu olmalı
    const preview = page.locator("main img").first();
    await expect(preview).toBeVisible();
    const box = await preview.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThan(0);
    expect(box?.height ?? 0).toBeGreaterThan(0);
  });

  test("detay sayfasında iddia bölümü ve boş bölüm bulunmaz", async ({ page }) => {
    await page.goto("/works/rehabis");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("Rehabis");

    // Kaldırılan iddia bölümleri ve müşteri bloğu render edilmemeli
    for (const heading of [
      /MİMARİ MEYDAN OKUMA/i,
      /MÜHENDİSLİK ÇÖZÜMÜ/i,
      /ÖLÇÜLEBİLİR SONUÇLAR/i,
      /TESLİM EDİLENLER/i,
      /ÖNE ÇIKAN METRİK/i,
      /MÜŞTERİ/i,
    ]) {
      await expect(page.getByText(heading)).toHaveCount(0);
    }

    // Hiçbir <section> boş kalmamalı
    const emptySections = await page.evaluate(() =>
      Array.from(document.querySelectorAll("main section"))
        .filter((section) => (section.textContent ?? "").trim().length === 0)
        .map((section) => section.className),
    );
    expect(emptySections, `boş bölümler: ${emptySections.join(" | ")}`).toEqual([]);
  });
});
