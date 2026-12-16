import fs from "node:fs";
import path from "node:path";
import { CommissionInquiryForm } from "@/components/CommissionInquiryForm";
import { GrandFinaleContact } from "@/components/GrandFinaleContact";
import enDict from "@/locales/en.json";
import kuDict from "@/locales/ku.json";
import trDict from "@/locales/tr.json";
import { describe, expect, it } from "vitest";

const contactSource = fs.readFileSync(
  path.resolve(process.cwd(), "src/components/GrandFinaleContact.tsx"),
  "utf-8",
);
const formSource = fs.readFileSync(
  path.resolve(process.cwd(), "src/components/CommissionInquiryForm.tsx"),
  "utf-8",
);

describe("Müşteri Odaklı İletişim & Talep Formu (Spec 0032)", () => {
  it("CommissionInquiryForm ve GrandFinaleContact geçerli bileşen fonksiyonlarıdır", () => {
    expect(typeof CommissionInquiryForm).toBe("function");
    expect(typeof GrandFinaleContact).toBe("function");
  });

  it("GrandFinaleContact birincil kanal olarak yalnızca WhatsApp ve E-posta sunar", () => {
    // WhatsApp
    expect(contactSource).toContain("wa.me/");
    expect(contactSource).toContain("905531675669");
    expect(contactSource).toContain("+90 553 167 56 69");

    // E-posta
    expect(contactSource).toContain("keklikabdullah07@gmail.com");
    expect(contactSource).toContain("mailto:");
    expect(contactSource).toContain("t.contact.sendEmail");
  });

  it("GrandFinaleContact Telegram ve Instagram birincil dispatch gürültüğü taşımaz", () => {
    expect(contactSource).not.toContain("t.me/");
    expect(contactSource).not.toContain("instagram.com/");
    expect(contactSource).not.toContain("TELEGRAM");
    expect(contactSource).not.toContain("INSTAGRAM");
    expect(contactSource).not.toContain("CommandPalette");
  });

  it("GrandFinaleContact footer'da sade GitHub / LinkedIn linkleri bırakır", () => {
    expect(contactSource).toContain("https://github.com/keklikabdullah07");
    expect(contactSource).toContain("https://www.linkedin.com/in/keklikabdullah/");
    expect(contactSource).toContain("GITHUB");
    expect(contactSource).toContain("LINKEDIN");
  });

  it("CommissionInquiryForm form alanlarını ve çift gönderim aksiyonunu içerir", () => {
    expect(formSource).toContain('id="inquiry-name"');
    expect(formSource).toContain('id="inquiry-contact"');
    expect(formSource).toContain('id="inquiry-message"');

    expect(formSource).toContain("wa.me/905531675669");
    expect(formSource).toContain("mailto:keklikabdullah07@gmail.com");
  });

  it("gönderim şablonu SITE_URL kullanır ve src altında abdullahkeklik.dev kalmaz", () => {
    expect(formSource).toContain("SITE_URL");

    const srcRoot = path.resolve(process.cwd(), "src");
    const collect = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? collect(full) : [full];
      });

    const files = collect(srcRoot);
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      expect(fs.readFileSync(file, "utf-8"), file).not.toContain("abdullahkeklik.dev");
    }
  });

  it("i18n sözlüklerinde contactForm anahtarları eksiksiz yer alır", () => {
    const dicts = [
      { lang: "TR", dict: trDict },
      { lang: "EN", dict: enDict },
      { lang: "KU", dict: kuDict },
    ];

    const requiredKeys = [
      "badge",
      "title",
      "subtitle",
      "nameLabel",
      "namePlaceholder",
      "contactLabel",
      "contactPlaceholder",
      "messageLabel",
      "messagePlaceholder",
      "submitWhatsApp",
      "submitEmail",
      "validationError",
      "directChannelsHeading",
    ];

    for (const { lang, dict } of dicts) {
      expect(dict, `${lang} contactForm eksik`).toHaveProperty("contactForm");
      const cf = (dict as unknown as { contactForm: Record<string, string> }).contactForm;
      for (const key of requiredKeys) {
        expect(cf[key], `${lang} contactForm.${key} eksik`).toBeDefined();
        expect(cf[key].length, `${lang} contactForm.${key} boş`).toBeGreaterThan(0);
      }
      // Spec 0032 ile kaldırılan anahtarlar
      expect(cf, `${lang} disciplineLabel kalmamalı`).not.toHaveProperty("disciplineLabel");
      expect(cf, `${lang} copiedSuccess kalmamalı`).not.toHaveProperty("copiedSuccess");
    }
  });

  it("gönderim şablonlarında sabit Türkçe metin kalmaz, i18n anahtarları kullanılır", () => {
    expect(formSource).not.toContain("İLETİŞİM TALEBİ");
    expect(formSource).not.toContain("Görüşmek istiyorum.");
    expect(formSource).not.toContain("Ad / Kurum");
    expect(formSource).not.toContain("PARTRIDGE İLETİŞİM FORMU");

    expect(formSource).toContain("t.contactForm.templateRequestTitle");
    expect(formSource).toContain("t.contactForm.templateDefaultMessage");
    expect(formSource).toContain("t.contactForm.templateNameLabel");
    expect(formSource).toContain("t.contactForm.templateMessageLabel");
  });

  it("form hata bildirimi erişilebilir sözleşmeyi taşır ve odak halkası kullanır", () => {
    expect(formSource).toContain('role="alert"');
    expect(formSource).toContain('aria-live="polite"');
    expect(formSource).toContain("aria-invalid={hasError}");
    expect(formSource).toContain("aria-describedby={hasError ? ERROR_ID : undefined}");
    expect(formSource).toContain("focus-visible:ring-2");
    // Çıplak outline-none kalmamalı
    expect(formSource).not.toMatch(/(?<!focus-visible:)outline-none/);
    // WCAG AA kontrast: emerald-700 zemin + beyaz metin
    expect(formSource).toContain("bg-emerald-700 hover:bg-emerald-800");
    expect(formSource).not.toContain("bg-emerald-600");
  });

  it("GrandFinaleContact başlığı ve logo alt metni i18n sözlüğünden gelir", () => {
    expect(contactSource).toContain("t.contact.headline1");
    expect(contactSource).toContain("t.contact.headline2");
    expect(contactSource).toContain("alt={t.contact.logoAlt}");
    expect(contactSource).not.toContain("LET&apos;S CRAFT");
    expect(contactSource).not.toContain(">TOGETHER.<");
  });

  it("İletişim ve form bileşenlerinde yapay zeka klişesi ikonları kesinlikle bulunmaz", () => {
    const files = [
      "src/components/GrandFinaleContact.tsx",
      "src/components/CommissionInquiryForm.tsx",
    ];
    const forbidden = ["Sparkles", "Wand", "Bot", "Brain"];

    for (const file of files) {
      const source = fs.readFileSync(path.resolve(process.cwd(), file), "utf-8");
      for (const icon of forbidden) {
        expect(source).not.toContain(icon);
      }
    }
  });
});
