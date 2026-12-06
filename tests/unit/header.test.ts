import fs from "node:fs";
import path from "node:path";
import { Header } from "@/components/Header";
import { describe, expect, it } from "vitest";

const headerSource = fs.readFileSync(
  path.resolve(process.cwd(), "src/components/Header.tsx"),
  "utf-8",
);

describe("Header Component & Brand Lockup (Spec 0032 — sadeleştirilmiş chrome)", () => {
  it("Header geçerli bir React bileşen fonksiyonudur", () => {
    expect(typeof Header).toBe("function");
  });

  it("Header kaynak kodunda AR monogramı ve ABDULLAH KEKLİK marka kilidi mevcuttur", () => {
    expect(headerSource).toContain("logo-monogram-ar.png");
    expect(headerSource).toContain("ABDULLAH KEKLİK");
    // Dekoratif logo: ad metni hemen yanında olduğu için alt boş bırakılır (a11y)
    expect(headerSource).toContain('alt=""');
  });

  it("Header yalnızca 3 temiz nav linki sunar: #works / #about / #contact", () => {
    expect(headerSource).toContain('href: "#works"');
    expect(headerSource).toContain('href: "#about"');
    expect(headerSource).toContain('href: "#contact"');
    expect(headerSource).toContain("t.header.works");
    expect(headerSource).toContain("t.header.about");
    expect(headerSource).toContain("t.header.contact");
    expect(headerSource).toContain("t.header.navLabel");

    // 3 link dışında çapa üretilmemeli
    const hrefMatches = headerSource.match(/href: "#[a-z-]+"/g) ?? [];
    expect(hrefMatches).toHaveLength(3);
  });

  it("Header TR/EN/KU dil seçicisini barındırır", () => {
    expect(headerSource).toContain("LanguageSwitcher");
  });

  it("Mobil menü aç/kapa düğmesi ARIA sözleşmesini taşır", () => {
    expect(headerSource).toContain("aria-expanded={menuOpen}");
    expect(headerSource).toContain('aria-controls="mobile-nav"');
    expect(headerSource).toContain("t.header.menuOpen");
    expect(headerSource).toContain("t.header.menuClose");
    expect(headerSource).toContain('id="mobile-nav"');
    // ESC ile kapatma + odak iadesi (klavye erişilebilirliği)
    expect(headerSource).toContain('e.key === "Escape"');
    expect(headerSource).toContain("toggleRef.current?.focus()");
    // md üstü genişlemede otomatik kapanma
    expect(headerSource).toContain('matchMedia("(min-width: 768px)")');
    // Menü daima DOM'da; görünürlük hidden ile yönetilir
    expect(headerSource).toContain('"hidden"');
  });

  it("Header'da ⌘K, koordinat, yerel saat, open-to-work ve dizin perdesi bulunmaz", () => {
    expect(headerSource).not.toContain("CommandPalette");
    expect(headerSource).not.toContain("EditorialDirectoryModal");
    expect(headerSource).not.toContain("useLocalTime");
    expect(headerSource).not.toContain("openToWork");
    expect(headerSource).not.toContain("⌘K");
    expect(headerSource).not.toContain("37°09");
    expect(headerSource).not.toContain('aria-label="Editoryal dizini aç"');
  });
});
