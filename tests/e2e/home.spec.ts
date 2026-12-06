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

    // AC-8: 4 bölüm görünür ve gerçekten boyutlu (A11y-first: region / contentinfo rolleri)
    const hero = page.getByRole("region", { name: /ABDULLAH/i });
    const works = page.getByRole("region", { name: /Seçilmiş Projeler/i });
    const about = page.getByRole("region", { name: /Mühendislik Refleksi/i });
    const contact = page.getByRole("contentinfo");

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

  test("iletişim formu doğrulama hatasını erişilebilir biçimde duyurur", async ({ page }) => {
    await page.goto("/");

    const nameInput = page.getByLabel(/AD SOYAD/i);
    const contactInput = page.getByLabel(/E-POSTA VEYA TELEFON/i);
    await expect(nameInput).toHaveAttribute("aria-invalid", "false");

    await page.getByRole("button", { name: /WHATSAPP İLE GÖNDER/i }).click();

    // Next.js route announcer da role="alert" taşıdığı için kapsamı footer'a daralt
    const alert = page.getByRole("contentinfo").getByRole("alert");
    await expect(alert).toBeVisible();
    await expect(nameInput).toHaveAttribute("aria-invalid", "true");
    await expect(contactInput).toHaveAttribute("aria-invalid", "true");
    await expect(nameInput).toHaveAttribute("aria-describedby", "inquiry-form-error");
    await expect(contactInput).toHaveAttribute("aria-describedby", "inquiry-form-error");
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

    const works = page.getByRole("region", { name: /Seçilmiş Projeler/i });
    const firstCaseStudy = works.getByRole("link", { name: /Detaylı Vaka İncelemesi/i }).first();
    await expect(firstCaseStudy).toBeVisible();
    const href = await firstCaseStudy.getAttribute("href");
    expect(href).toMatch(/^\/works\/.+/);

    await firstCaseStudy.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /ARŞİVE GERİ DÖN/i })).toBeVisible();
  });

  test("mobil görünümde menü düğmesi ARIA sözleşmesi, Escape odak iadesi ve md üstü kapanma", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const toggle = page.getByRole("button", { name: /Menü/i });
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toHaveAttribute("aria-controls", "mobile-nav");

    // aria-controls hedefi daima DOM'da olmalı
    await expect(page.locator("#mobile-nav")).toHaveCount(1);
    await expect(page.getByRole("navigation", { name: /Ana gezinme/i })).toBeHidden();

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");

    const mobileNav = page.getByRole("navigation", { name: /Ana gezinme/i });
    await expect(mobileNav).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: "İŞLER" })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: "HAKKIMDA" })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: "İLETİŞİM" })).toBeVisible();

    // Escape kapatır ve odağı düğmeye geri verir
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(mobileNav).toBeHidden();
    await expect(toggle).toBeFocused();

    // Görünüm alanı md üstüne genişlerse menü otomatik kapanır
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(page.locator("#mobile-nav")).toBeHidden();
  });

  test("küratörlü vitrin önizleme görselleri gerçekten yüklenir ve kaynak rozetleri görünür", async ({
    page,
  }) => {
    await page.goto("/");

    const works = page.getByRole("region", { name: /Seçilmiş Projeler/i });
    await expect(works).toBeVisible();

    // Yalnızca erişilebilir adı olan görseller: dekoratif ikon SVG'leri (role=img, adsız) hariç tutulur.
    const previews = works.getByRole("img", { name: /.+/ });
    const count = await previews.count();
    expect(count, "her vitrin satırı bir önizleme taşımalı").toBeGreaterThanOrEqual(5);

    for (let i = 0; i < count; i++) {
      const preview = previews.nth(i);
      await preview.scrollIntoViewIfNeeded();
      await expect(preview).toBeVisible();

      const alt = await preview.getAttribute("alt");
      expect((alt ?? "").trim().length, `önizleme #${i} alt metni`).toBeGreaterThan(0);

      const box = await preview.boundingBox();
      expect(box, `önizleme #${i} boundingBox`).not.toBeNull();
      expect(box?.width ?? 0).toBeGreaterThan(0);
      expect(box?.height ?? 0).toBeGreaterThan(0);

      await expect
        .poll(() => preview.evaluate((el) => (el as HTMLImageElement).naturalWidth), {
          timeout: 15000,
          message: `önizleme #${i} yüklenmedi`,
        })
        .toBeGreaterThan(0);
    }

    // Kaynak rozetleri — canlı vitrin yalnızca doğrulanmış GitHub depoları taşır;
    // doğrulanmamış GitLab bağlantısı veya NDA iddiası vitrinde bulunmamalıdır.
    await expect(works.getByText("GitHub").first()).toBeVisible();
    await expect(works.getByText("GitLab")).toHaveCount(0);
    await expect(works.getByText("Kurumsal / NDA")).toHaveCount(0);

    // 16:10 oranı korunmalı (kompakt önizleme çerçevesi)
    const firstBox = await previews.first().boundingBox();
    expect(firstBox).not.toBeNull();
    const ratio = (firstBox?.width ?? 0) / (firstBox?.height ?? 1);
    expect(ratio).toBeGreaterThan(1.5);
    expect(ratio).toBeLessThan(1.7);
  });
});
