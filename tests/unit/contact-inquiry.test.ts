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

  it("gönderim şablonlarında abdullahkeklik.dev geçer, .com alan adı kalmaz", () => {
    expect(formSource).toContain("abdullahkeklik.dev");
    expect(formSource).not.toContain("abdullahkeklik.com");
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
