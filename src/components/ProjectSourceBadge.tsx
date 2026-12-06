"use client";

import { useI18n } from "@/context/LanguageContext";
import type { ProjectSourceLabelKey } from "@/services/projectService";
import type { ProjectSource } from "@/types/project";
import { Building2, GitBranch, Github } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface ProjectSourceBadgeProps {
  source: ProjectSource;
  className?: string;
}

const SOURCE_META: Record<ProjectSource, { icon: LucideIcon; labelKey: ProjectSourceLabelKey }> = {
  github: { icon: Github, labelKey: "sourceGithub" },
  gitlab: { icon: GitBranch, labelKey: "sourceGitlab" },
  private: { icon: Building2, labelKey: "sourcePrivate" },
};

/**
 * Kaynak rozeti: GitHub / GitLab / Kurumsal · NDA.
 * Yerelleştirilmiş etiket + dekoratif ikon; metin kontrastı WCAG AA uyumludur.
 */
export function ProjectSourceBadge({ source, className = "" }: ProjectSourceBadgeProps) {
  const { t } = useI18n();
  const meta = SOURCE_META[source] ?? SOURCE_META.github;
  const Icon = meta.icon;
  const label = t.curatedWorks[meta.labelKey];

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border border-hairline bg-canvas px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-ink-body ${className}`}
    >
      <Icon className="h-3 w-3 text-ink-muted" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
