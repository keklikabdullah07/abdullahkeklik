"use client";

import { useI18n } from "@/context/LanguageContext";
import { RevealOnScroll } from "./MotionWrapper";

const stack: string[] = [
  "TypeScript",
  "React",
  "Next.js",
  "React Native",
  "Node.js",
  "NestJS",
  "PostgreSQL",
  "C#",
  ".NET",
  "Angular",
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
        <div className="pb-12 border-b border-hairline">
          <div className="text-xs font-mono text-ink-muted uppercase tracking-widest mb-3">
            <span>{t.bio.sectionBadge}</span>
          </div>
          <h2
            id="about-heading"
            className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-ink font-sans leading-[1.05]"
          >
            {t.bio.title}
          </h2>
        </div>
      </RevealOnScroll>

      {/* Kısa Tanıtım + Kullandığım Teknolojiler */}
      <RevealOnScroll delay={0.1}>
        <div className="py-16 md:py-20">
          <p className="text-base sm:text-lg text-ink-body font-sans leading-relaxed max-w-3xl">
            {t.bio.intro}
          </p>

          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink font-sans mt-12 mb-6">
            {t.bio.stackTitle}
          </h3>

          <ul className="flex flex-wrap gap-1.5">
            {stack.map((item) => (
              <li
                key={item}
                className="text-[11px] font-mono px-2.5 py-1 rounded bg-canvas border border-hairline text-ink-muted"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </RevealOnScroll>
    </section>
  );
}
