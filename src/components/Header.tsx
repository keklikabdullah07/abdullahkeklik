"use client";

import { useI18n } from "@/context/LanguageContext";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LanguageSwitcher } from "./LanguageSwitcher";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas rounded-sm";

export function Header() {
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Mobil menü açıkken ESC ile kapatma (klavye erişilebilirliği) + odağı düğmeye geri ver
  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  // Görünüm alanı md (768px) üstüne genişlerse mobil menüyü otomatik kapat
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 768px)");
    const handleChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMenuOpen(false);
    };
    mql.addEventListener("change", handleChange);
    return () => mql.removeEventListener("change", handleChange);
  }, []);

  const navItems = [
    { href: "#works", label: t.header.works },
    { href: "#about", label: t.header.about },
    { href: "#contact", label: t.header.contact },
  ];

  return (
    <header className="w-full border-b border-hairline/60 bg-canvas/85 backdrop-blur-md sticky top-0 z-40 transition-colors">
      <div className="max-w-7xl mx-auto px-6 md:px-12 h-20 flex items-center justify-between gap-4">
        {/* Sol: Marka Kilidi (Logo + Ad) */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className={`flex items-center gap-3 text-ink hover:text-primary transition-colors ${FOCUS_RING}`}
          >
            <div className="relative h-9 w-[55px] sm:h-11 sm:w-[67px] shrink-0 flex items-center justify-center">
              <Image
                src="/logo-monogram-ar.png"
                alt=""
                width={67}
                height={44}
                className="object-contain w-full h-full"
                priority
                unoptimized
              />
            </div>
            <span className="font-bold text-base md:text-lg tracking-tight font-sans">
              ABDULLAH KEKLİK
            </span>
          </Link>

          <span className="hidden lg:inline-flex items-center px-2 py-0.5 rounded bg-surface border border-hairline text-[10px] font-mono text-ink-muted uppercase tracking-wider">
            {t.header.discipline}
          </span>
        </div>

        {/* Sağ: 3 Temiz Nav Linki + Dil Seçici */}
        <div className="flex items-center gap-2 md:gap-6">
          <nav aria-label={t.header.navLabel} className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`inline-flex items-center min-h-[32px] px-3 rounded-md font-mono text-xs uppercase tracking-wider text-ink-muted hover:text-ink hover:bg-surface transition-colors ${FOCUS_RING}`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:block">
            <LanguageSwitcher size="sm" />
          </div>

          <button
            ref={toggleRef}
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? t.header.menuClose : t.header.menuOpen}
            className={`md:hidden inline-flex items-center justify-center h-11 w-11 rounded-md bg-surface border border-hairline text-ink hover:text-primary transition-colors ${FOCUS_RING}`}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobil: Hafif Menü (3 Link + Dil Seçici) — aria-controls hedefi daima DOM'da kalır */}
      <nav
        id="mobile-nav"
        aria-label={t.header.navLabel}
        className={
          menuOpen
            ? "md:hidden border-t border-hairline bg-canvas px-6 py-4 flex flex-col gap-1"
            : "hidden"
        }
      >
        {navItems.map((item) => (
          <a
            key={item.href}
            href={item.href}
            onClick={() => setMenuOpen(false)}
            className={`inline-flex items-center min-h-[44px] px-3 rounded-md font-mono text-xs uppercase tracking-wider text-ink hover:bg-surface transition-colors ${FOCUS_RING}`}
          >
            {item.label}
          </a>
        ))}

        <div className="pt-3">
          <LanguageSwitcher size="md" />
        </div>
      </nav>
    </header>
  );
}
