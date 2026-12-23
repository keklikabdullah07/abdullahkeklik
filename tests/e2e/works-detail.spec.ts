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

    await page.goto("/works/rehasyon");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("Rehasyon");

    // Hero önizleme ve üç panel görseli gerçekten yüklenir.
    for (const name of [
      /Rehasyon tanıtım sitesinin ana sayfası/,
      /Öğrenci listesi ekranı/,
      /Rapor takibi ekranı/,
      /Günlük yoklama ekranı/,
    ]) {
      const image = page.getByRole("img", { name });
      await image.scrollIntoViewIfNeeded();
      await expect(image).toBeVisible();
      await expect
        .poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth))
        .toBeGreaterThan(0);
    }

    for (const name of [
      "Hangi sorunu çözüyor",
      "Neler yapıyor",
      "Kimler kullanıyor",
      "Nasıl geliştirildi",
      "Şu anki durum",
    ]) {
      await expect(page.getByRole("heading", { level: 2, name: new RegExp(name) })).toBeVisible();
    }

    // Kaynak rozeti
    await expect(page.getByText("Özel proje").first()).toBeVisible();

    // Tanıtım sitesi bağlantısı
    await expect(page.getByRole("link", { name: /SİTEYE GİT/i })).toHaveAttribute(
      "href",
      "https://rehasyon.com",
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

  test("eski /works/rehabis adresi yeni sayfaya yönlenir", async ({ page }) => {
    await page.goto("/works/rehabis");
    await expect(page).toHaveURL(/\/works\/rehasyon$/);
  });

  test("geri navigasyon projelere döndürür", async ({ page }) => {
    await page.goto("/works/rehasyon");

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
    await page.goto("/works/rehasyon");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("Rehasyon");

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
