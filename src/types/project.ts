export type ProjectCategory = "individual" | "corporate";

/**
 * Küratörlü kaynak sözleşmesi.
 * - "github"  → herkese açık GitHub deposu (repoSlug ile isteğe bağlı zenginleştirme)
 * - "gitlab"  → herkese açık GitLab deposu (repoSlug ile isteğe bağlı zenginleştirme)
 * - "private" → kurumsal / NDA; repo URL'si ve repoSlug **bulunmaz**
 */
export type ProjectSource = "github" | "gitlab" | "private";

/** Üç dilli metin (TR / EN / KU). */
export interface LocalizedText {
  tr: string;
  en: string;
  ku: string;
}

/** Detay sayfası galeri görseli. */
export interface ProjectGalleryItem {
  /** "/projects/<slug>-01.webp" gibi public yolu */
  src: string;
  /** Anlamlı alt metni (boş bırakılmaz); düz metin veya üç dilli nesne olabilir. */
  alt: LocalizedText | string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: ProjectCategory;
  /** Küratörlü kaynak — zorunlu; otomatik repo taraması yoktur. */
  source: ProjectSource;
  language?: string;
  stars?: number;
  tagline: string;
  description: string;
  tags: string[];
  githubUrl?: string;
  gitlabUrl?: string;
  demoUrl?: string;
  /** Canlı ürün bağlantısı (varsa vitrin satırında ve detay sayfasında gösterilir). */
  liveUrl?: string;
  /**
   * İsteğe bağlı sunucu-taraflı metadata zenginleştirme için açıkça listelenmiş
   * herkese açık depo: "kullanici/depo". Yalnızca source "github"/"gitlab" iken kullanılır.
   */
  repoSlug?: string;
  /** 16:10 önizleme görseli: "/projects/<slug>-preview.svg" */
  previewImage?: string;
  /** Önizleme alt metni; düz metin veya üç dilli nesne olabilir. */
  previewAlt?: LocalizedText | string;
  /** Detay sayfası galerisi; tanımlı değilse galeri bloğu hiç render edilmez. */
  gallery?: ProjectGalleryItem[];
  featured: boolean;
  highlightMetric?: string;
  year?: string;
  client?: string;
  discipline?: string;
  challenge?: string;
  solution?: string;
  impact?: string[];
  deliverables?: string[];
}
