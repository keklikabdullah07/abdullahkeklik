import fs from "node:fs";
import path from "node:path";
import { GrandFinaleContact } from "@/components/GrandFinaleContact";
import enDict from "@/locales/en.json";
import kuDict from "@/locales/ku.json";
import trDict from "@/locales/tr.json";
import { describe, expect, it } from "vitest";

describe("GrandFinaleContact & Footer White Monogram Lockup", () => {
  it("GrandFinaleContact geçerli bir React bileşen fonksiyonudur", () => {
    expect(typeof GrandFinaleContact).toBe("function");
  });

  it("Footer künyesinde Beyaz AK Monogramı (/logo-monogram.png) yer almalıdır", () => {
    const contactFilePath = path.join(process.cwd(), "src/components/GrandFinaleContact.tsx");
    const fileContent = fs.readFileSync(contactFilePath, "utf-8");

    // /logo-monogram.png ve alt metni doğrulaması
    expect(fileContent).toContain('src="/logo-monogram.png"');
    expect(fileContent).toContain("alt={t.contact.logoAlt}");
    expect(fileContent).toContain("t.contact.footerTitle");
  });

  it("Footer bileşeninde eski vektör ChukarLogo kalıntısı bulunmamalıdır", () => {
    const contactFilePath = path.join(process.cwd(), "src/components/GrandFinaleContact.tsx");
    const fileContent = fs.readFileSync(contactFilePath, "utf-8");

    expect(fileContent).not.toContain("ChukarLogo");

    // Alt metin ve başlık artık i18n sözlüğünden gelir
    for (const dict of [trDict, enDict, kuDict]) {
      expect(dict.contact.logoAlt.length).toBeGreaterThan(0);
      expect(dict.contact.headline1.length).toBeGreaterThan(0);
      expect(dict.contact.headline2.length).toBeGreaterThan(0);
    }
  });
});
