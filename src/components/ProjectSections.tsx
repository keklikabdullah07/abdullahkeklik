"use client";

import { resolveLocalizedAlt } from "@/components/ProjectPreview";
import { useI18n } from "@/context/LanguageContext";
import type { ProjectSection } from "@/types/project";

/**
 * Veri dosyasından gelen anlatım bölümleri. Numaralandırma "Genel Bakış" (01)
 * sonrasından devam eder. Maddeler iç içe kart yerine kılcal çizgiyle ayrılır.
 */
export function ProjectSections({ sections }: { sections?: ProjectSection[] }) {
  const { locale } = useI18n();

  if (!sections || sections.length === 0) return null;

  return (
    <>
      {sections.map((section, index) => (
        <section key={section.id} aria-labelledby={`bolum-${section.id}`} className="space-y-4">
          <h2
            id={`bolum-${section.id}`}
            className="text-xs font-mono text-primary-hover uppercase tracking-widest"
          >
            [ {String(index + 2).padStart(2, "0")} — {section.heading[locale]} ]
          </h2>

          {section.body && (
            <p className="text-base sm:text-lg text-ink-body font-sans leading-relaxed">
              {section.body[locale]}
            </p>
          )}

          {section.items && (
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 pt-2">
              {section.items.map((item) => (
                <li key={item.text.tr} className="border-t border-hairline pt-4 space-y-2">
                  {item.title && (
                    <h3 className="text-base font-semibold text-ink font-sans">
                      {item.title[locale]}
                    </h3>
                  )}
                  <p className="text-sm sm:text-base text-ink-body font-sans leading-relaxed">
                    {item.text[locale]}
                  </p>
                </li>
              ))}
            </ul>
          )}

          {section.image && (
            <figure className="space-y-2 pt-2">
              <img
                src={section.image.src}
                alt={resolveLocalizedAlt(section.image.alt, locale) ?? section.heading[locale]}
                width={section.image.width}
                height={section.image.height}
                loading="lazy"
                decoding="async"
                className="h-auto w-full rounded-md border border-hairline bg-surface"
              />
              <figcaption className="text-sm font-sans text-ink-muted">
                {section.image.caption[locale]}
              </figcaption>
            </figure>
          )}
        </section>
      ))}
    </>
  );
}
