"use client";

import { ProjectGallery } from "@/components/ProjectGallery";
import { ProjectPreview } from "@/components/ProjectPreview";
import { ProjectSections } from "@/components/ProjectSections";
import { ProjectSourceBadge } from "@/components/ProjectSourceBadge";
import { useI18n } from "@/context/LanguageContext";
import type { Project, ProjectGalleryItem } from "@/types/project";
import { ArrowLeft, ArrowUpRight, ExternalLink, GitBranch, Github } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface ProjectDetailViewProps {
  project: Project;
  nextProject: Project;
  projectNumber: string;
  totalProjects: string;
  nextProjectNumber: string;
  galleryItems: ProjectGalleryItem[];
  publicRepoUrl: string | null;
  liveUrl?: string;
}

/**
 * Proje detay sayfasının sunumu. İşaretleme ve className değerleri
 * `src/app/works/[slug]/page.tsx` içinden birebir taşındı; yalnızca görünür
 * metinler aktif dile çözülür (t.projectDetail.* / project.*[locale]).
 */
export function ProjectDetailView({
  project,
  nextProject,
  projectNumber,
  totalProjects,
  nextProjectNumber,
  galleryItems,
  publicRepoUrl,
  liveUrl,
}: ProjectDetailViewProps) {
  const { locale, t } = useI18n();
  // Anlatım bölümü olan projede başlık ve önizleme geniş ekranda yan yana durur.
  const hasSections = (project.sections?.length ?? 0) > 0;

  return (
    <main className="min-h-screen bg-canvas text-ink selection:bg-primary selection:text-primary-contrast transition-colors">
      {/* Üst Editoryal Navigasyon Çubuğu */}
      <header className="w-full border-b border-hairline bg-canvas/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 md:px-12 h-20 flex items-center justify-between">
          <Link
            href="/#curated-works"
            className="inline-flex items-center gap-3 text-xs font-mono uppercase tracking-widest text-ink-muted hover:text-primary transition-colors py-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.projectDetail.back}</span>
          </Link>

          <div className="flex items-center gap-6">
            <span className="hidden sm:inline text-xs font-mono text-ink-muted uppercase">
              {t.projectDetail.project} [{projectNumber}/{totalProjects}]
            </span>
            <Link
              href="/"
              className="group flex items-center gap-2.5 text-ink hover:text-primary transition-colors"
              aria-label={t.projectDetail.homeLabel}
            >
              <div className="relative h-8 w-[49px] shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                <Image
                  src="/logo-monogram-ar.png"
                  alt={t.a11y.monogramAlt}
                  width={49}
                  height={32}
                  className="object-contain w-full h-full filter drop-shadow-[0_2px_8px_rgba(200,83,43,0.15)]"
                  unoptimized
                />
              </div>
            </Link>
          </div>
        </div>
      </header>

      {/* Proje Başlık ve Hero Alanı */}
      <section
        className={`max-w-7xl mx-auto px-6 md:px-12 pt-16 md:pt-24 pb-12 border-b border-hairline ${
          hasSections ? "lg:grid lg:grid-cols-12 lg:gap-12 lg:items-center" : ""
        }`}
      >
        <div className={hasSections ? "lg:col-span-5" : undefined}>
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-ink-muted uppercase tracking-widest mb-4">
            <span>
              {t.projectDetail.project} [{projectNumber}]
            </span>
            <ProjectSourceBadge source={project.source} />
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-ink font-sans leading-[1.05]">
            {project.title}
          </h1>

          <p className="text-lg sm:text-2xl font-light text-ink-body font-sans mt-6 max-w-3xl leading-relaxed">
            {project.tagline[locale]}
          </p>
        </div>

        {/* Hero önizleme çerçevesi (16:10) */}
        <div className={hasSections ? "mt-10 lg:mt-0 lg:col-span-7" : "mt-10 max-w-4xl"}>
          <ProjectPreview project={project} variant="hero" priority />
        </div>
      </section>

      {/* 2 Kolonlu Asimetrik Editoryal Düzen */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Sol Kolon: Künye Tablosu & Butonlar (Sticky) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-8">
          <div className="rounded-xl bg-surface border border-hairline p-6 md:p-8 space-y-6">
            {project.client && (
              <div className="border-b border-hairline pb-4">
                <span className="text-[10px] font-mono text-ink-muted uppercase tracking-widest">
                  {t.projectDetail.client}
                </span>
                <p className="text-sm font-sans font-medium text-ink mt-1">{project.client}</p>
              </div>
            )}

            {(project.year || project.discipline) && (
              <div
                className={`border-b border-hairline pb-4 flex justify-between ${
                  hasSections ? "items-start gap-6" : "items-center"
                }`}
              >
                {project.year && (
                  <div>
                    <span className="text-[10px] font-mono text-ink-muted uppercase tracking-widest">
                      {t.projectDetail.year}
                    </span>
                    <p className="text-sm font-sans font-medium text-ink mt-1">{project.year}</p>
                  </div>
                )}

                {project.discipline && (
                  <div>
                    <span className="text-[10px] font-mono text-ink-muted uppercase tracking-widest">
                      {t.projectDetail.type}
                    </span>
                    <p className="text-sm font-sans font-medium text-amber-text mt-1">
                      {project.discipline[locale]}
                    </p>
                  </div>
                )}
              </div>
            )}

            <div>
              <span className="text-[10px] font-mono text-ink-muted uppercase tracking-widest block mb-2">
                {t.projectDetail.technologies}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-mono px-2.5 py-1 rounded bg-canvas border border-hairline text-ink-body"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Dış Bağlantı Butonları */}
            <div className="pt-4 space-y-3">
              {liveUrl && (
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-primary hover:bg-primary-hover active:bg-primary-active text-primary-contrast font-mono text-xs uppercase tracking-wider transition-all duration-200"
                >
                  <span>{t.projectDetail.visitSite}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}

              {publicRepoUrl && (
                <a
                  href={publicRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-canvas hover:bg-surface-raised border border-hairline text-ink font-mono text-xs uppercase tracking-wider transition-all duration-200"
                >
                  {project.source === "gitlab" ? (
                    <GitBranch className="w-4 h-4 text-ink-muted" />
                  ) : (
                    <Github className="w-4 h-4 text-ink-muted" />
                  )}
                  <span>{t.projectDetail.sourceCode}</span>
                </a>
              )}
            </div>
          </div>
        </aside>

        {/* Sağ Kolon: Editoryal İçerik & Mimari Bölümler */}
        <article className="lg:col-span-8 space-y-16">
          {/* Genel Bakış */}
          <section className="space-y-4">
            <span className="text-xs font-mono text-primary-hover uppercase tracking-widest">
              [ 01 — {t.projectDetail.overview} ]
            </span>
            <p className="text-base sm:text-lg text-ink-body font-sans leading-relaxed">
              {project.description[locale]}
            </p>
          </section>

          {/* Anlatım bölümleri — yalnız veri dosyasında tanımlıysa */}
          <ProjectSections sections={project.sections} />

          {/* Galeri — yalnızca tanımlıysa render edilir */}
          <ProjectGallery items={galleryItems} />
        </article>
      </div>

      {/* Alt Kapanış: Sonraki Projeye Geçiş Teaser Kartı */}
      <section className="border-t border-hairline bg-surface/60">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-20">
          <Link
            href={`/works/${nextProject.slug}`}
            className="group block p-8 sm:p-12 rounded-2xl bg-surface border border-hairline hover:border-primary transition-all duration-300 hover:shadow-warm"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <span className="text-xs font-mono text-primary-hover uppercase tracking-widest block mb-2">
                  {t.projectDetail.next} [{nextProjectNumber}/{totalProjects}] →
                </span>
                <h3 className="text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ink group-hover:text-primary transition-colors font-sans">
                  {nextProject.title}
                </h3>
                <p className="text-sm font-sans text-ink-muted mt-2">
                  {[nextProject.client, nextProject.discipline?.[locale]]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>

              <div className="w-14 h-14 rounded-full bg-canvas border border-hairline group-hover:bg-primary group-hover:border-primary group-hover:text-primary-contrast transition-all duration-300 flex items-center justify-center shrink-0 group-hover:translate-x-2">
                <ArrowUpRight className="w-6 h-6 transition-transform" />
              </div>
            </div>
          </Link>
        </div>
      </section>
    </main>
  );
}
