"use client";

import { useI18n } from "@/context/LanguageContext";
import type { ProjectGalleryItem } from "@/types/project";
import { useState } from "react";

interface ProjectGalleryProps {
  items: ProjectGalleryItem[];
}

function GalleryFigure({ item }: { item: ProjectGalleryItem }) {
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  return (
    <figure className="overflow-hidden rounded-md border border-hairline bg-surface">
      <img
        src={item.src}
        alt={item.alt}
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
 */
export function ProjectGallery({ items }: ProjectGalleryProps) {
  const { t } = useI18n();

  if (items.length === 0) return null;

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
        {items.map((item) => (
          <GalleryFigure key={item.src} item={item} />
        ))}
      </div>
    </section>
  );
}
