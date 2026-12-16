import { type Locator, expect, test } from "@playwright/test";

/**
 * WCAG 2.1 AA küçük metin kontrastı (≥ 4.5:1) — tarayıcıda hesaplanan gerçek renklerden.
 * Arka plan, öğenin kendi background-color'ı yarı saydamsa yukarı doğru düzleştirilir;
 * böylece "boyanmamış hareketli hap" gibi durumlar sahte geçemez.
 */
type Rgba = { r: number; g: number; b: number; a: number };

const parseColor = (value: string): Rgba => {
  const match = value.match(/rgba?\(([^)]+)\)/);
  if (!match) throw new Error(`Beklenmeyen renk değeri: ${value}`);
  const parts = match[1]
    .split(/[,/\s]+/)
    .filter(Boolean)
    .map(Number);
  const [r, g, b] = parts;
  const a = parts.length > 3 ? parts[3] : 1;
  return { r, g, b, a };
};

const channel = (value: number) => {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const luminance = ({ r, g, b }: Rgba) =>
  0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);

const contrastRatio = (foreground: Rgba, background: Rgba) => {
  const a = luminance(foreground);
  const b = luminance(background);
  const [light, dark] = a > b ? [a, b] : [b, a];
  return (light + 0.05) / (dark + 0.05);
};

const readColors = (locator: Locator) =>
  locator.evaluate(async (element) => {
    // CSS geçişleri (transition-colors) bitmeden ölçüm yapma: aksi halde ara durum okunur
    // ve sahte bir kontrast değeri üretilir. Geçiş bittikten sonra kararlı durum ölçülür.
    await Promise.all(
      element.getAnimations().map((animation) => animation.finished.catch(() => undefined)),
    );

    const parse = (value: string) => {
      const match = value.match(/rgba?\(([^)]+)\)/);
      if (!match) throw new Error(`Beklenmeyen renk: ${value}`);
      const parts = match[1]
        .split(/[,/\s]+/)
        .filter(Boolean)
        .map(Number);
      return {
        r: parts[0],
        g: parts[1],
        b: parts[2],
        a: parts.length > 3 ? parts[3] : 1,
      };
    };

    const layers: { r: number; g: number; b: number; a: number }[] = [];
    let node: Element | null = element;
    while (node) {
      const parsed = parse(window.getComputedStyle(node).backgroundColor);
      if (parsed.a > 0) layers.push(parsed);
      if (parsed.a >= 0.999) break;
      node = node.parentElement;
    }

    let background = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) {
      const layer = layers[i];
      background = {
        r: layer.r * layer.a + background.r * (1 - layer.a),
        g: layer.g * layer.a + background.g * (1 - layer.a),
        b: layer.b * layer.a + background.b * (1 - layer.a),
        a: 1,
      };
    }

    return {
      color: window.getComputedStyle(element).color,
      ownBackground: window.getComputedStyle(element).backgroundColor,
      background: `rgb(${Math.round(background.r)}, ${Math.round(background.g)}, ${Math.round(
        background.b,
      )})`,
    };
  });

const contrastOf = async (locator: Locator) => {
  const { color, ownBackground, background } = await readColors(locator);
  const foreground = parseColor(color);
  const resolvedBackground = parseColor(background);
  const ratio = contrastRatio(foreground, resolvedBackground);
  return {
    ratio,
    detail: `metin ${color} / arka plan ${background} (öğenin kendi background-color: ${ownBackground}) = ${ratio.toFixed(
      2,
    )}:1`,
  };
};

const expectAA = async (locator: Locator, label: string) => {
  const { ratio, detail } = await contrastOf(locator);
  expect(ratio, `${label} — ${detail}`).toBeGreaterThanOrEqual(4.5);
};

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
    const works = page.getByRole("region", { name: /Projeler/i });
    const about = page.getByRole("region", { name: /Hakkımda/i });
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

    const works = page.getByRole("region", { name: /Projeler/i });
    const firstCaseStudy = works.getByRole("link", { name: /Proje detayı/i }).first();
    await expect(firstCaseStudy).toBeVisible();
    const href = (await firstCaseStudy.getAttribute("href")) ?? "";
    expect(href).toMatch(/^\/works\/.+/);

    // Kök neden (kanıtlı, spec 0036 AC-5): `next dev` /works/[slug] rotasını ilk istekte derliyor.
    // 8 paralel işçi altında derleme 3,8–6,8 sn sürüyor ve tıklama -> URL süresi toHaveURL'ün
    // 5 sn'lik varsayılan penceresini aşıyor (ilk GET /works/rehabis 4,7–11,9 sn). Üretim
    // derlemesinde rota SSG ile önceden üretildiği için 75/75 ölçümde medyan 423 ms, en kötü
    // 611 ms — ziyaretçi etkilenmiyor. Bu yüzden yalnızca bu testte rotayı önceden ısıtıyoruz;
    // src ve genel zaman aşımları değişmedi.
    await page.request.get(href);

    await firstCaseStudy.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /PROJELERE DÖN/i })).toBeVisible();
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

  test("küratörlü vitrin önizleme yüzeyleri görünür, boyutlu ve erişilebilir ad taşır", async ({
    page,
  }) => {
    await page.goto("/");

    const works = page.getByRole("region", { name: /Projeler/i });
    await expect(works).toBeVisible();

    // İki gerçek ürün, her biri tanıtım sitesinin ekran görüntüsüyle (<img>).
    const previews = works.locator("img");
    await expect(previews).toHaveCount(2);
    const count = await previews.count();

    for (let i = 0; i < count; i++) {
      const preview = previews.nth(i);
      await preview.scrollIntoViewIfNeeded();
      await expect(preview).toBeVisible();

      const alt = await preview.getAttribute("alt");
      expect((alt ?? "").trim().length, `önizleme #${i} alt metni`).toBeGreaterThan(0);

      // Görsel gerçekten yüklenmiş olmalı (kırık görsel geçmez).
      await expect
        .poll(() => preview.evaluate((element) => (element as HTMLImageElement).naturalWidth), {
          message: `önizleme #${i} naturalWidth`,
        })
        .toBeGreaterThan(0);

      const box = await preview.boundingBox();
      expect(box, `önizleme #${i} boundingBox`).not.toBeNull();
      expect(box?.width ?? 0).toBeGreaterThan(0);
      expect(box?.height ?? 0).toBeGreaterThan(0);
    }

    // Kaynak rozeti: özel proje. Depo adı veya NDA iddiası vitrinde bulunmamalıdır.
    await expect(works.getByText("Özel proje").first()).toBeVisible();
    await expect(works.getByText("GitHub")).toHaveCount(0);
    await expect(works.getByText("GitLab")).toHaveCount(0);
    // Kelime sınırı: "tarafından" gibi Türkçe kelimelerin içindeki "nda" alt dizisi eşleşmemeli.
    await expect(works.getByText(/\bNDA\b/i)).toHaveCount(0);

    // Her proje kendi tanıtım sitesine bağlanır.
    const liveLinks = works.getByRole("link", { name: /Siteyi aç/i });
    await expect(liveLinks).toHaveCount(2);
    await expect(liveLinks.nth(0)).toHaveAttribute("href", "https://rehabis.abdullahkeklik.com.tr");
    await expect(liveLinks.nth(1)).toHaveAttribute(
      "href",
      "https://kresyanimda.abdullahkeklik.com.tr",
    );

    // 16:10 oranı korunmalı (kompakt önizleme çerçevesi)
    const firstBox = await previews.first().boundingBox();
    expect(firstBox).not.toBeNull();
    const ratio = (firstBox?.width ?? 0) / (firstBox?.height ?? 1);
    expect(ratio).toBeGreaterThan(1.5);
    expect(ratio).toBeLessThan(1.7);
  });

  test("dil seçici aktif düğmesi WCAG AA metin kontrastını sağlar (masaüstü ve mobil menü)", async ({
    page,
  }) => {
    await page.goto("/");

    // --- Masaüstü: TR (varsayılan), ardından EN tıklandıktan sonra ---
    const desktopChecked = page.locator('button[role="radio"][aria-checked="true"]:visible');
    await expect(desktopChecked).toHaveCount(1);
    await expect(desktopChecked).toHaveText("TR");
    await expectAA(desktopChecked, "TR — masaüstü dil seçici");

    await page
      .getByRole("radiogroup", { name: /Dil seçimi/i })
      .getByRole("radio", { name: "EN" })
      .click();
    await expect(desktopChecked).toHaveText("EN");
    await expectAA(desktopChecked, "EN — masaüstü dil seçici");

    // --- Mobil menü: açık menüdeki işaretli düğme (EN), sonra TR ---
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    // Kaydedilen dil EN olarak korunduğu için düğmenin erişilebilir adı "Open menu"; eski ad yalnızca hidrasyon öncesinde eşleşiyordu.
    const toggle = page.getByRole("button", { name: "Open menu" });
    await expect(toggle).toBeVisible();
    await toggle.click();

    const mobileNav = page.locator("#mobile-nav");
    await expect(mobileNav).toBeVisible();

    const mobileChecked = mobileNav.locator('button[role="radio"][aria-checked="true"]');
    await expect(mobileChecked).toHaveCount(1);
    await expectAA(mobileChecked, "mobil menü — işaretli dil düğmesi (EN)");

    await mobileNav.getByRole("radio", { name: "TR" }).click();
    await expect(mobileChecked).toHaveText("TR");
    await expectAA(mobileChecked, "mobil menü — işaretli dil düğmesi (TR)");

    await mobileNav.getByRole("radio", { name: "EN" }).click();
    await expect(mobileChecked).toHaveText("EN");
    await expectAA(mobileChecked, "mobil menü — işaretli dil düğmesi (EN, tekrar)");
  });
});
