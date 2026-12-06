import type { Project } from "@/types/project";

/**
 * İsteğe bağlı, salt-okunur depo metadata zenginleştirmesi.
 *
 * Kurallar (Spec 0033, UNK-2 RULED):
 * - Yalnızca `source` değeri "github"/"gitlab" olan ve `repoSlug` ile **açıkça listelenmiş**
 *   herkese açık depolar için çalışır.
 * - Sunucu tarafında, önbellekli (`next.revalidate`) ve zaman sınırlıdır (`AbortSignal.timeout`).
 * - Hiçbir hata fırlatmaz, log yazmaz; her durumda yerel küratörlü veriye düşer.
 * - Vitrine proje eklemez/silmez ve yerel alanların üzerine yazmaz — yalnızca boş alanları tamamlar.
 */

export interface RepoMetadata {
  stars?: number;
  language?: string;
  updatedAt?: string;
}

const FETCH_TIMEOUT_MS = 2500;
const REVALIDATE_SECONDS = 3600;

/**
 * GitHub depo yolu güvenlik doğrulaması: yalnızca "kullanici/depo" biçimi.
 * `..` veya fazladan `/` içeren her şey reddedilir; aksi halde slug API URL'sine
 * enterpolasyonla path-traversal / beklenmeyen uç nokta enjekte edebilirdi.
 */
const GITHUB_REPO_SLUG = /^[\w.-]+\/[\w.-]+$/;

function isSafeGithubSlug(slug: string): boolean {
  if (!GITHUB_REPO_SLUG.test(slug)) return false;
  const [owner, repo] = slug.split("/");
  return owner !== "." && owner !== ".." && repo !== "." && repo !== "..";
}

function isEnrichmentEnabled(project: Project): boolean {
  if (project.source === "private") return false;
  if (!project.repoSlug) return false;
  if (process.env.DISABLE_REMOTE_REPO_FETCH === "1") return false;
  // Birim testleri ve ağ erişimi olmayan ortamlar: hiçbir ağ çağrısı yapılmaz.
  if (process.env.NODE_ENV === "test" || process.env.VITEST) return false;
  return true;
}

function buildEndpoint(project: Project): string | null {
  if (!project.repoSlug) return null;
  if (project.source === "github") {
    // Doğrulanmamış slug asla URL'ye enterpole edilmez.
    if (!isSafeGithubSlug(project.repoSlug)) return null;
    return `https://api.github.com/repos/${project.repoSlug}`;
  }
  if (project.source === "gitlab") {
    return `https://gitlab.com/api/v4/projects/${encodeURIComponent(project.repoSlug)}`;
  }
  return null;
}

function toNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function toText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value : undefined;
}

function normalize(payload: Record<string, unknown>, project: Project): RepoMetadata {
  if (project.source === "gitlab") {
    return {
      stars: toNumber(payload.star_count),
      language: toText(payload.language),
      updatedAt: toText(payload.last_activity_at),
    };
  }
  return {
    stars: toNumber(payload.stargazers_count),
    language: toText(payload.language),
    updatedAt: toText(payload.pushed_at),
  };
}

/**
 * Tek bir proje için depo metadatasını getirir; erişilemezse `null` döner.
 */
export async function fetchRepoMetadata(project: Project): Promise<RepoMetadata | null> {
  if (!isEnrichmentEnabled(project)) return null;

  const endpoint = buildEndpoint(project);
  if (!endpoint) return null;

  try {
    const response = await fetch(endpoint, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { Accept: "application/json" },
      next: { revalidate: REVALIDATE_SECONDS },
    });

    if (!response.ok) return null;

    const payload = (await response.json()) as Record<string, unknown>;
    return normalize(payload, project);
  } catch {
    // Timeout, ağ hatası, rate-limit, JSON hatası: sessizce yerel veriye düş.
    return null;
  }
}

/**
 * Proje listesini zenginleştirir; yalnızca boş alanları tamamlar, sıra ve içerik korunur.
 */
export async function enrichProjects(projects: Project[]): Promise<Project[]> {
  return Promise.all(
    projects.map(async (project) => {
      const metadata = await fetchRepoMetadata(project);
      if (!metadata) return project;

      return {
        ...project,
        stars: project.stars ?? metadata.stars,
        language: project.language ?? metadata.language,
      };
    }),
  );
}
