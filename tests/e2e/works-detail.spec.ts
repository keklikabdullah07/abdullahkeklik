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

    await page.goto("/works/kidscare");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("KidsCare");

    // Hero önizleme: görsel tanımlı olmadığı için tipografik geri dönüş yüzeyi.
    const heroPreview = page.getByRole("img", { name: /KidsCare/i }).first();
    await expect(heroPreview).toBeVisible();

    const label = await heroPreview.getAttribute("aria-label");
    expect((label ?? "").trim().length, "hero önizlemesi erişilebilir adı").toBeGreaterThan(0);

    const heroBox = await heroPreview.boundingBox();
    expect(heroBox, "hero boundingBox null olmamalı").not.toBeNull();
    expect(heroBox?.width ?? 0).toBeGreaterThan(0);
    expect(heroBox?.height ?? 0).toBeGreaterThan(0);

    // Kaynak rozeti
    await expect(page.getByText("GitHub").first()).toBeVisible();

    expect(badResponses, `4xx/5xx yanıtlar: ${badResponses.join(" | ")}`).toEqual([]);
    expect(consoleErrors, `Konsol hataları: ${consoleErrors.join(" | ")}`).toEqual([]);
    expect(pageErrors, `Sayfa hataları: ${pageErrors.join(" | ")}`).toEqual([]);
  });

  test("silinen proje (/works/chukar-engine) 404 döndürür", async ({ page }) => {
    const response = await page.goto("/works/chukar-engine");
    expect(response?.status(), "chukar-engine 404 olmalı").toBe(404);

    // 404 yüzeyi: sade başlık, açıklama ve projelere dönüş bağlantısı.
    await expect(page.getByRole("heading", { level: 1, name: /Proje bulunamadı/i })).toBeVisible();
    await expect(page.getByText("Aradığınız proje bu sitede yer almıyor.")).toBeVisible();
    await expect(page.getByRole("link", { name: /PROJELERE DÖN/i })).toBeVisible();
  });

  test("geri navigasyon projelere döndürür", async ({ page }) => {
    await page.goto("/works/kidscare");

    const backLink = page.getByRole("link", { name: /PROJELERE DÖN/i });
    await expect(backLink).toBeVisible();
    await backLink.click();

    await expect(page).toHaveURL(/#curated-works$/);
    await expect(page.getByRole("region", { name: /Projeler/i })).toBeVisible();
  });

  test("galerisi olmayan projede galeri bloğu hiç render edilmez", async ({ page }) => {
    await page.goto("/works/bloodseal");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("BloodSeal");
    await expect(page.getByRole("region", { name: /Ekran Görüntüleri/i })).toHaveCount(0);

    // Önizleme yüzeyi yine de görünür ve boyutlu olmalı
    const preview = page.getByRole("img", { name: /BloodSeal/i }).first();
    await expect(preview).toBeVisible();
    const box = await preview.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThan(0);
    expect(box?.height ?? 0).toBeGreaterThan(0);
  });

  test("detay sayfasında iddia bölümü ve boş bölüm bulunmaz", async ({ page }) => {
    await page.goto("/works/moi-special");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("Moi Special");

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
