"use client";

import { useI18n } from "@/context/LanguageContext";
import { Cpu, Feather, Shield } from "lucide-react";
import type React from "react";
import { RevealOnScroll } from "./MotionWrapper";

interface Discipline {
  number: string;
  titleKey: "discipline1Title" | "discipline2Title" | "discipline3Title" | "discipline4Title";
  subtitleKey:
    | "discipline1Subtitle"
    | "discipline2Subtitle"
    | "discipline3Subtitle"
    | "discipline4Subtitle";
  stack: string[];
}

const disciplines: Discipline[] = [
  {
    number: "01",
    titleKey: "discipline1Title",
    subtitleKey: "discipline1Subtitle",
    stack: ["React 19", "Next.js", "Framer Motion", "Lenis", "Tailwind"],
  },
  {
    number: "02",
    titleKey: "discipline2Title",
    subtitleKey: "discipline2Subtitle",
    stack: ["TypeScript", "Rust / WASM", "Go", "Kafka", "PostgreSQL"],
  },
  {
    number: "03",
    titleKey: "discipline3Title",
    subtitleKey: "discipline3Subtitle",
    stack: ["Design Tokens", "Radix Primitives", "A11y-First", "Storybook"],
  },
  {
    number: "04",
    titleKey: "discipline4Title",
    subtitleKey: "discipline4Subtitle",
    stack: ["SVG Primitives", "Canvas Transforms", "Schema Plugins", "Zod"],
  },
];

interface Principle {
  number: string;
  titleKey: "principle1Title" | "principle2Title" | "principle3Title";
  subtitleKey: "principle1Subtitle" | "principle2Subtitle" | "principle3Subtitle";
  descKey: "principle1Desc" | "principle2Desc" | "principle3Desc";
  icon: typeof Shield;
}

const principles: Principle[] = [
  {
    number: "01",
    titleKey: "principle1Title",
    subtitleKey: "principle1Subtitle",
    descKey: "principle1Desc",
    icon: Shield,
  },
  {
    number: "02",
    titleKey: "principle2Title",
    subtitleKey: "principle2Subtitle",
    descKey: "principle2Desc",
    icon: Feather,
  },
  {
    number: "03",
    titleKey: "principle3Title",
    subtitleKey: "principle3Subtitle",
    descKey: "principle3Desc",
    icon: Cpu,
  },
];

interface Milestone {
  year: string;
  roleKey: "milestone1Role" | "milestone2Role" | "milestone3Role";
  orgKey: "milestone1Org" | "milestone2Org" | "milestone3Org";
  descKey: "milestone1Desc" | "milestone2Desc" | "milestone3Desc";
}

const milestones: Milestone[] = [
  {
    year: "2026",
    roleKey: "milestone1Role",
    orgKey: "milestone1Org",
    descKey: "milestone1Desc",
  },
  {
    year: "2025",
    roleKey: "milestone2Role",
    orgKey: "milestone2Org",
    descKey: "milestone2Desc",
  },
  {
    year: "2024",
    roleKey: "milestone3Role",
    orgKey: "milestone3Org",
    descKey: "milestone3Desc",
  },
];

export function EditorialBio() {
  const { t } = useI18n();

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative w-full py-28 px-6 md:px-12 max-w-7xl mx-auto border-t border-hairline transition-colors"
    >
      {/* Üst Künye */}
      <RevealOnScroll>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-hairline">
          <div>
            <div className="text-xs font-mono text-ink-muted uppercase tracking-widest mb-3">
              <span>{t.bio.sectionBadge}</span>
            </div>
            <h2
              id="about-heading"
              className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-ink font-sans leading-[1.05]"
            >
              {t.bio.title1}
              <br />
              <span className="text-ink-body font-light">{t.bio.title2}</span>
            </h2>
          </div>

          <p className="text-sm font-sans text-ink-muted max-w-md leading-relaxed">
            {t.bio.subtitle}
          </p>
        </div>
      </RevealOnScroll>

      {/* Anlatı: Alıntı + Biyografik Özet */}
      <RevealOnScroll delay={0.1}>
        <div className="py-16 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start border-b border-hairline">
          <div className="lg:col-span-5">
            <blockquote className="text-2xl sm:text-3xl font-light text-ink font-sans leading-snug">
              &ldquo;{t.bio.quote}{" "}
              <span className="font-semibold text-primary">{t.bio.quoteHighlight}</span>
              &rdquo;
            </blockquote>
          </div>

          <div className="lg:col-span-7 space-y-6 text-base sm:text-lg text-ink-body font-sans leading-relaxed">
            <p>{t.bio.narrativeP1}</p>
            <p>{t.bio.narrativeP2}</p>
            <p className="text-sm font-mono text-ink-muted pt-4 border-t border-hairline/60">
              {t.bio.narrativeFocus}
            </p>
          </div>
        </div>
      </RevealOnScroll>

      {/* Uzmanlık & Yığın (Manifesto özü) */}
      <div className="py-16 md:py-20 border-b border-hairline">
        <RevealOnScroll>
          <div className="mb-10">
            <span className="text-xs font-mono text-primary uppercase tracking-widest block mb-2">
              {t.bio.expertiseBadge}
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink font-sans">
              {t.bio.expertiseTitle}
            </h3>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
          {disciplines.map((disc, idx) => (
            <RevealOnScroll key={disc.number} delay={idx * 0.06}>
              <div className="flex items-baseline gap-4">
                <span className="font-mono text-xs text-primary font-bold">[{disc.number}]</span>
                <div className="flex-1">
                  <h4 className="text-lg sm:text-xl font-bold text-ink font-sans tracking-tight">
                    {t.bio[disc.titleKey]}
                  </h4>
                  <p className="text-xs font-mono text-amber mt-1">{t.bio[disc.subtitleKey]}</p>
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {disc.stack.map((item) => (
                      <span
                        key={item}
                        className="text-[11px] font-mono px-2.5 py-1 rounded bg-canvas border border-hairline text-ink-muted"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>

      {/* Çalışma Prensipleri */}
      <div className="py-16 md:py-20 border-b border-hairline">
        <RevealOnScroll>
          <div className="mb-10">
            <span className="text-xs font-mono text-primary uppercase tracking-widest block mb-2">
              {t.bio.principlesBadge}
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink font-sans">
              {t.bio.principlesTitle}
            </h3>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {principles.map((principle, idx) => {
            const Icon = principle.icon;
            return (
              <RevealOnScroll key={principle.number} delay={idx * 0.1}>
                <div className="p-8 rounded-xl bg-surface border border-hairline flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-xs font-mono text-primary font-semibold">
                        [{principle.number}]
                      </span>
                      <div className="p-2.5 rounded-lg bg-canvas border border-hairline text-ink-muted">
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>

                    <h4 className="text-xl font-bold text-ink font-sans tracking-tight mb-2">
                      {t.bio[principle.titleKey]}
                    </h4>
                    <div className="text-xs font-mono text-amber font-medium mb-4">
                      {t.bio[principle.subtitleKey]}
                    </div>

                    <p className="text-sm text-ink-body font-sans leading-relaxed">
                      {t.bio[principle.descKey]}
                    </p>
                  </div>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>
      </div>

      {/* Seçilmiş Dönüm Noktaları */}
      <RevealOnScroll>
        <div className="pt-16 md:pt-20">
          <div className="flex items-center justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-mono text-amber uppercase tracking-widest block mb-2">
                {t.bio.timelineBadge}
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink font-sans">
                {t.bio.timelineTitle}
              </h3>
            </div>
            <span className="text-xs font-mono text-ink-muted">[ 2024 — 2026 ]</span>
          </div>

          <div className="border border-hairline rounded-2xl divide-y divide-hairline bg-surface/50 overflow-hidden">
            {milestones.map((m) => (
              <div
                key={m.year}
                className="p-6 md:p-8 flex flex-col md:flex-row md:items-start justify-between gap-6"
              >
                <div className="flex items-baseline gap-6 md:gap-10 md:w-1/3">
                  <span className="font-mono text-lg font-bold text-primary">[{m.year}]</span>
                  <div>
                    <h4 className="text-base font-bold text-ink font-sans">{t.bio[m.roleKey]}</h4>
                    <p className="text-xs font-mono text-ink-muted mt-1">{t.bio[m.orgKey]}</p>
                  </div>
                </div>

                <div className="md:w-2/3">
                  <p className="text-sm font-sans text-ink-body leading-relaxed">
                    {t.bio[m.descKey]}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
}
