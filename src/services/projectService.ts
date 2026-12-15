import { initialProjects } from "@/data/projects";
import type { Project, ProjectGalleryItem, ProjectSource } from "@/types/project";

/** Kaynak rozeti için i18n anahtarı. */
export type ProjectSourceLabelKey = "sourceGithub" | "sourceGitlab" | "sourcePrivate";

/**
 * Tüm küratörlü vitrin projelerini döndürür (DIP).
 */
export function getAllProjects(): Project[] {
  return initialProjects;
}

/**
 * Slug değerine göre tek bir proje getirir.
 */
export function getProjectBySlug(slug: string): Project | undefined {
  return initialProjects.find((p) => p.slug === slug);
}

/**
 * İndekse göre sıradaki döngüsel projeyi getirir.
 */
export function getNextProject(currentSlug: string): {
  project: Project;
  nextIndex: number;
  total: number;
} {
  const currentIndex = initialProjects.findIndex((p) => p.slug === currentSlug);
  const safeIndex = currentIndex === -1 ? 0 : currentIndex;
  const nextIndex = (safeIndex + 1) % initialProjects.length;

  return {
    project: initialProjects[nextIndex],
    nextIndex: nextIndex + 1,
    total: initialProjects.length,
  };
}

/**
 * Önizleme görseli yolu; tanımlı değilse `null` (bileşen tipografik geri dönüş çizer).
 */
export function getProjectPreview(project: Project): string | null {
  return project.previewImage ?? null;
}

/**
 * Kaynak rozeti için i18n anahtarını döndürür.
 */
export function getProjectSourceBadge(project: Project): ProjectSourceLabelKey {
  const source: ProjectSource = project.source;
  if (source === "gitlab") return "sourceGitlab";
  if (source === "private") return "sourcePrivate";
  return "sourceGithub";
}

/**
 * Galeri görselleri; tanımlı değilse boş dizi (galeri bloğu hiç render edilmez).
 */
export function getProjectGallery(project: Project): ProjectGalleryItem[] {
  return project.gallery ?? [];
}

/**
 * Herkese açık depo bağlantısı; `private` kayıtlarda daima `null`.
 */
export function getPublicRepoUrl(project: Project): string | null {
  if (project.source === "private") return null;
  return project.githubUrl ?? project.gitlabUrl ?? null;
}
