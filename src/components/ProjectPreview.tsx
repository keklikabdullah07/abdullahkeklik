"use client";

import { useI18n } from "@/context/LanguageContext";
import { getProjectPreview } from "@/services/projectService";
import type { SupportedLocale } from "@/types/i18n";
import type { LocalizedText, Project } from "@/types/project";
import { useEffect, useRef, useState } from "react";
import { ProjectSourceBadge } from "./ProjectSourceBadge";

interface ProjectPreviewProps {
  project: Project;
  /** "compact": vitrin satırı · "hero": detay sayfası başlığı */
  variant?: "compact" | "hero";
  /** Detay sayfası hero'sunda eager yükleme */
  priority?: boolean;
  className?: string;
}

/**
 * Düz metin veya üç dilli nesneyi aktif dile çözer; çözülemezse `null` döner.
 * Hem `previewAlt` hem galeri `alt` alanları bu tek çözücüyü kullanır.
 */
export function resolveLocalizedAlt(
  alt: LocalizedText | string | undefined,
  locale: SupportedLocale,
): string | null {
  if (typeof alt === "string") return alt.trim().length > 0 ? alt : null;

  if (alt && typeof alt === "object") {
    const localized = alt[locale] ?? alt.tr;
    if (localized && localized.trim().length > 0) return localized;
  }

  return null;
}

/**
 * Önizleme alt metnini çözer: düz metin, üç dilli nesne veya türetilmiş başlık.
 */
export function resolvePreviewAlt(project: Project, locale: SupportedLocale): string {
  const localized = resolveLocalizedAlt(project.previewAlt, locale);
  if (localized) return localized;

  const context = project.discipline ? project.discipline[locale] : project.client;
  return context ? `${project.title} — ${context}` : project.title;
}

function getInitials(title: string): string {
  return title
    .split(/\s+/)
    .filter((word) => word.length > 0)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

/**
 * 16:10 önizleme çerçevesi.
 * Görsel yoksa veya yüklenemezse tipografik geri dönüş yüzeyi çizer —
 * kırık görsel ikonu asla görünmez.
 */
export function ProjectPreview({
  project,
  variant = "compact",
  priority = false,
  className = "",
}: ProjectPreviewProps) {
  const { locale, t } = useI18n();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const src = getProjectPreview(project);
  const showImage = Boolean(src) && failedSrc !== src;
  const alt = resolvePreviewAlt(project, locale);
  const isHero = variant === "hero";

  // Hidrasyon öncesi tamamlanmış hatalı yüklemeleri yakala: `onError` olayı
  // React bağlanmadan önce ateşlenmişse kırık görsel ikonu görünür kalırdı.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth === 0) {
      setFailedSrc(src);
    }
  }, [src]);

  return (
    <div
      className={`relative aspect-[16/10] w-full overflow-hidden rounded-md border border-hairline bg-surface ${className}`}
    >
      {showImage ? (
        <img
          ref={imgRef}
          src={src ?? ""}
          alt={alt}
          width={800}
          height={500}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(28, 22, 19, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(28, 22, 19, 0.06) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
          className="flex h-full w-full flex-col justify-between p-3 sm:p-4"
        >
          <div className="flex items-start justify-between gap-2">
            <span
              aria-hidden="true"
              className={`font-mono font-semibold tracking-tight text-ink/80 ${
                isHero ? "text-3xl sm:text-5xl" : "text-lg sm:text-xl"
              }`}
            >
              {getInitials(project.title)}
            </span>
            {/* Kaynak rozeti yalnızca hero'da: compact satırda zaten ProjectSourceBadge var. */}
            {isHero && <ProjectSourceBadge source={project.source} />}
          </div>

          <div className="min-w-0">
            <p
              className={`truncate font-sans font-medium text-ink ${
                isHero ? "text-base sm:text-lg" : "text-xs sm:text-sm"
              }`}
            >
              {project.title}
            </p>
            <p className="truncate font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              {t.curatedWorks.previewFallbackLabel}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
