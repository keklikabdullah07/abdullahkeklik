"use client";

import { useI18n } from "@/context/LanguageContext";
import type { ProjectGalleryItem } from "@/types/project";
import { useEffect, useRef, useState } from "react";
import { resolveLocalizedAlt } from "./ProjectPreview";

interface ProjectGalleryProps {
  items: ProjectGalleryItem[];
}

interface GalleryFigureProps {
  item: ProjectGalleryItem;
  index: number;
  alt: string;
  onFail: (index: number) => void;
}

function GalleryFigure({ item, index, alt, onFail }: GalleryFigureProps) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Hidrasyon öncesi tamamlanmış hatalı yüklemeleri yakala (`onError` kaçırılmış olabilir).
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth === 0) {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    if (failed) onFail(index);
  }, [failed, index, onFail]);

  if (failed) return null;

  return (
    <figure className="overflow-hidden rounded-md border border-hairline bg-surface">
      <img
        ref={imgRef}
        src={item.src}
        alt={alt}
        width={800}
        height={500}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="aspect-[16/10] w-full object-cover"
      />
    </figure>
  );
}

/**
 * Detay sayfası galerisi. `items` boşsa hiçbir blok render edilmez;
 * yüklenemeyen görseller sessizce atlanır (kırık görsel ikonu görünmez).
 * Tüm görseller başarısız olursa başlık dahil bölümün tamamı kaldırılır.
 */
export function ProjectGallery({ items }: ProjectGalleryProps) {
  const { locale, t } = useI18n();
  const [failedIndices, setFailedIndices] = useState<number[]>([]);

  const handleFail = (index: number) => {
    setFailedIndices((prev) => (prev.includes(index) ? prev : [...prev, index]));
  };

  if (items.length === 0) return null;
  if (failedIndices.length >= items.length) return null;

  return (
    <section
      aria-labelledby="project-gallery-heading"
      className="space-y-6 border-t border-hairline pt-12"
    >
      <div className="space-y-2">
        <span className="text-xs font-mono uppercase tracking-widest text-ink-muted">
          [ {t.curatedWorks.galleryBadge} ]
        </span>
        <h2
          id="project-gallery-heading"
          className="text-2xl font-bold tracking-tight text-ink font-sans sm:text-3xl"
        >
          {t.curatedWorks.galleryHeading}
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {items.map((item, index) => (
          <GalleryFigure
            key={item.src}
            item={item}
            index={index}
            alt={resolveLocalizedAlt(item.alt, locale) ?? ""}
            onFail={handleFail}
          />
        ))}
      </div>
    </section>
  );
}
