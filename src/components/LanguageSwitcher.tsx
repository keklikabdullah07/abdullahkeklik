"use client";

import { useI18n } from "@/context/LanguageContext";
import type { SupportedLocale } from "@/types/i18n";
import type React from "react";

const languages: { code: SupportedLocale; label: string; full: string }[] = [
  { code: "tr", label: "TR", full: "Türkçe" },
  { code: "en", label: "EN", full: "English" },
  { code: "ku", label: "KU", full: "Kurdî" },
];

interface LanguageSwitcherProps {
  className?: string;
  size?: "sm" | "md";
}

export function LanguageSwitcher({ className = "", size = "sm" }: LanguageSwitcherProps) {
  const { locale, setLocale } = useI18n();

  return (
    <div
      role="radiogroup"
      aria-label="Dil seçimi / Language selector"
      className={`inline-flex items-center p-0.5 rounded-md bg-surface/90 border border-hairline text-ink-muted ${className}`}
    >
      {languages.map((lang) => {
        const isActive = locale === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            role="radio"
            aria-checked={isActive}
            title={lang.full}
            onClick={() => setLocale(lang.code)}
            className={`inline-flex items-center justify-center font-mono uppercase tracking-wider transition-colors duration-200 min-h-[44px] md:min-h-[32px] min-w-[44px] md:min-w-[32px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas rounded-sm ${
              size === "sm" ? "px-2 py-1 text-[11px]" : "px-3 py-1.5 text-xs"
            } ${isActive ? "bg-ink text-canvas font-semibold" : "hover:text-ink text-ink-muted"}`}
          >
            <span>{lang.label}</span>
          </button>
        );
      })}
    </div>
  );
}
