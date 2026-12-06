"use client";

import { ProjectPreview } from "@/components/ProjectPreview";
import { ProjectSourceBadge } from "@/components/ProjectSourceBadge";
import { useI18n } from "@/context/LanguageContext";
import {
  type ProjectFilterCategory,
  getFilteredProjects,
  getProjectCounts,
  getPublicRepoUrl,
} from "@/services/projectService";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Code2, ExternalLink, GitBranch, Github, Terminal } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { EASE_EDITORIAL, RevealOnScroll } from "./MotionWrapper";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas rounded-sm";

const MAX_VISIBLE_TAGS = 5;

export function CuratedWorks() {
  const { t } = useI18n();
  const [selectedFilter, setSelectedFilter] = useState<ProjectFilterCategory>("all");
  const shouldReduceMotion = useReducedMotion();

  const filteredProjects = getFilteredProjects(selectedFilter);
  const { all: countAll, systems: countSystems, web: countWeb } = getProjectCounts();

  return (
    <section
      id="curated-works"
      aria-labelledby="works-heading"
      className="relative w-full py-24 px-6 md:px-12 max-w-7xl mx-auto border-t border-hairline"
    >
      {/* Üst Editoryal Başlık — #works çapası (Header nav hedefi) */}
      <div id="works" className="scroll-mt-24">
        <RevealOnScroll>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-hairline">
            <div>
              <div className="text-xs font-mono text-ink-muted uppercase tracking-widest mb-3">
                <span>{t.curatedWorks.sectionBadge}</span>
              </div>
              <h2
                id="works-heading"
                className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ink font-sans"
              >
                {t.curatedWorks.title}
              </h2>
            </div>

            <p className="text-sm font-sans text-ink-muted max-w-md leading-relaxed">
              {t.curatedWorks.subtitle}
            </p>
          </div>
        </RevealOnScroll>
      </div>

      {/* Kategori Filtre Çubuğu */}
      <RevealOnScroll delay={0.1}>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 py-8 border-b border-hairline">
          <button
            type="button"
            onClick={() => setSelectedFilter("all")}
            className={`relative min-h-[32px] px-4 py-2 rounded-md font-mono text-xs uppercase tracking-wider transition-colors duration-200 flex items-center gap-2 ${FOCUS_RING} ${
              selectedFilter === "all"
                ? "text-canvas font-semibold"
                : "bg-surface hover:bg-surface-raised text-ink-muted hover:text-ink border border-hairline"
            }`}
          >
            {selectedFilter === "all" && (
              <motion.span
                layoutId="activeFilterPill"
                className="absolute inset-0 bg-ink rounded-md shadow-xs -z-0"
                transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
              />
            )}
            <span className="relative z-10">{t.curatedWorks.tabAll}</span>
            <span className="relative z-10 opacity-70">[{String(countAll).padStart(2, "0")}]</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedFilter("systems")}
            className={`relative min-h-[32px] px-3 sm:px-4 py-2 rounded-md font-mono text-xs uppercase tracking-wider transition-colors duration-200 flex items-center gap-2 ${FOCUS_RING} ${
              selectedFilter === "systems"
                ? "text-primary-contrast font-semibold"
                : "bg-surface hover:bg-surface-raised text-ink-muted hover:text-ink border border-hairline"
            }`}
          >
            {selectedFilter === "systems" && (
              <motion.span
                layoutId="activeFilterPill"
                className="absolute inset-0 bg-primary rounded-md shadow-xs -z-0"
                transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
              />
            )}
            <Terminal className="w-3.5 h-3.5 relative z-10" aria-hidden="true" />
            <span className="relative z-10">{t.curatedWorks.tabSystems}</span>
            <span className="relative z-10 opacity-80">
              [{String(countSystems).padStart(2, "0")}]
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedFilter("web")}
            className={`relative min-h-[32px] px-3 sm:px-4 py-2 rounded-md font-mono text-xs uppercase tracking-wider transition-colors duration-200 flex items-center gap-2 ${FOCUS_RING} ${
              selectedFilter === "web"
                ? "text-canvas font-semibold"
                : "bg-surface hover:bg-surface-raised text-ink-muted hover:text-ink border border-hairline"
            }`}
          >
            {selectedFilter === "web" && (
              <motion.span
                layoutId="activeFilterPill"
                className="absolute inset-0 bg-amber rounded-md shadow-xs -z-0"
                transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
              />
            )}
            <Code2 className="w-3.5 h-3.5 relative z-10" aria-hidden="true" />
            <span className="relative z-10">{t.curatedWorks.tabWeb}</span>
            <span className="relative z-10 opacity-80">[{String(countWeb).padStart(2, "0")}]</span>
          </button>
        </div>
      </RevealOnScroll>

      {/* Proje İndeksi — grounded satırlar + kompakt 16:10 önizleme */}
      <motion.div layout className="divide-y divide-hairline">
        <AnimatePresence mode="popLayout">
          {filteredProjects.map((project, index) => {
            const indexFormatted = String(index + 1).padStart(2, "0");
            const publicRepoUrl = getPublicRepoUrl(project);
            const visibleTags = project.tags.slice(0, MAX_VISIBLE_TAGS);
            // Detay sayfası (/works/[slug]) ile aynı öncelik: liveUrl → demoUrl.
            const liveUrl = project.liveUrl ?? project.demoUrl;

            return (
              <motion.article
                layout
                key={project.id}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.98 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.35, ease: EASE_EDITORIAL }}
                className="group relative py-8 md:py-10 px-4 -mx-4 rounded-lg transition-colors duration-300 hover:bg-surface/40 flex flex-col md:flex-row md:items-center gap-4 md:gap-6"
              >
                {/* Kompakt 16:10 önizleme — masaüstünde solda, mobilde başlık altında tam genişlik */}
                <div className="order-2 w-full shrink-0 md:order-1 md:w-44 lg:w-52">
                  <ProjectPreview project={project} />
                </div>

                {/* Başlık, kaynak rozeti, künye ve teknoloji yığını */}
                <div className="order-1 flex-1 min-w-0 md:order-2">
                  <div className="flex items-baseline gap-4 md:gap-6">
                    <span className="font-mono text-xs md:text-sm text-ink-muted group-hover:text-primary transition-colors">
                      [{indexFormatted}]
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <Link
                          href={`/works/${project.slug}`}
                          className={`text-xl sm:text-2xl md:text-3xl font-semibold text-ink group-hover:text-primary transition-colors duration-200 inline-flex items-center gap-2 ${FOCUS_RING}`}
                        >
                          <span>{project.title}</span>
                        </Link>

                        {project.language && (
                          <span className="font-mono text-[11px] px-2 py-0.5 rounded border border-hairline bg-surface text-ink-muted">
                            {project.language}
                          </span>
                        )}

                        <ProjectSourceBadge source={project.source} />
                      </div>

                      <div className="text-xs font-mono text-ink-muted mt-1.5 flex flex-wrap items-center gap-2 sm:gap-3">
                        <span className="text-ink font-medium">{project.client}</span>
                        <span className="inline-block w-1 h-1 rounded-full bg-hairline" />
                        <span className="text-ink-body font-sans">{project.tagline}</span>
                      </div>

                      <ul
                        aria-label={t.curatedWorks.stackLabel}
                        className="flex flex-wrap gap-1.5 mt-3"
                      >
                        {visibleTags.map((tag) => (
                          <li
                            key={tag}
                            className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface border border-hairline text-ink-muted"
                          >
                            {tag}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Sağ: Metrik, Disiplin, Repo / Canlı bağlantı ve Vaka Çalışması */}
                <div className="order-3 flex items-center gap-3 sm:gap-4 self-end md:self-auto shrink-0">
                  {project.highlightMetric && (
                    <span className="hidden xl:inline-flex items-center text-xs font-mono px-2.5 py-1 rounded bg-surface border border-hairline text-ink-muted">
                      {project.highlightMetric}
                    </span>
                  )}

                  <span className="text-xs font-mono px-2.5 py-1 rounded bg-amber/10 border border-amber/20 text-amber font-medium">
                    {project.discipline || "Systems"}
                  </span>

                  {publicRepoUrl && (
                    <a
                      href={publicRepoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={t.curatedWorks.repoLabel}
                      aria-label={t.curatedWorks.repoLabel}
                      className={`w-9 h-9 rounded-full border border-hairline flex items-center justify-center text-ink-muted hover:text-primary hover:border-primary transition-colors ${FOCUS_RING}`}
                    >
                      {project.source === "gitlab" ? (
                        <GitBranch className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Github className="w-4 h-4" aria-hidden="true" />
                      )}
                    </a>
                  )}

                  {liveUrl && (
                    <a
                      href={liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={t.curatedWorks.liveLinkLabel}
                      aria-label={t.curatedWorks.liveLinkLabel}
                      className={`w-9 h-9 rounded-full border border-hairline flex items-center justify-center text-ink-muted hover:text-primary hover:border-primary transition-colors ${FOCUS_RING}`}
                    >
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}

                  <Link
                    href={`/works/${project.slug}`}
                    title={t.curatedWorks.caseStudyTitle}
                    aria-label={t.curatedWorks.caseStudyTitle}
                    className={`w-9 h-9 rounded-full border border-hairline flex items-center justify-center text-ink-muted hover:text-primary-contrast hover:bg-primary hover:border-primary transition-colors duration-200 ${FOCUS_RING}`}
                  >
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
