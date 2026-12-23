export type ProjectCategory = "individual" | "corporate";

/**
 * Küratörlü kaynak sözleşmesi.
 * - "github"  → herkese açık GitHub deposu (repoSlug ile isteğe bağlı zenginleştirme)
 * - "gitlab"  → herkese açık GitLab deposu (repoSlug ile isteğe bağlı zenginleştirme)
 * - "private" → özel proje; repo URL'si ve repoSlug **bulunmaz**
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

/** Ayrıntı bölümünün ek görseli; boyutlar yerleşim kaymasını önler. */
export interface ProjectSectionImage extends ProjectGalleryItem {
  width: number;
  height: number;
  caption: LocalizedText;
}

/** Ayrıntı bölümündeki tek madde. */
export interface ProjectSectionItem {
  title?: LocalizedText;
  text: LocalizedText;
}

/** Detay sayfasının veri dosyasından gelen isteğe bağlı anlatım bölümü. */
export interface ProjectSection {
  id: string;
  heading: LocalizedText;
  body?: LocalizedText;
  items?: ProjectSectionItem[];
  /** Ek görsel; verilmezse bölüm yalnız metinle çizilir. Proje başına en çok 3. */
  image?: ProjectSectionImage;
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
  tagline: LocalizedText;
  description: LocalizedText;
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
  /** 16:10 önizleme görseli: "/projects/<slug>-preview.webp" */
  previewImage?: string;
  /** Paylaşım (Open Graph) görseli; tanımlı değilse site monogramı kullanılır. */
  shareImage?: { src: string; width: number; height: number };
  /** Önizleme alt metni; düz metin veya üç dilli nesne olabilir. */
  previewAlt?: LocalizedText | string;
  /** Detay sayfası galerisi; tanımlı değilse galeri bloğu hiç render edilmez. */
  gallery?: ProjectGalleryItem[];
  /** Detay sayfası anlatım bölümleri; tanımlı değilse hiçbir şey render edilmez. */
  sections?: ProjectSection[];
  featured: boolean;
  year?: string;
  client?: string;
  discipline?: LocalizedText;
}
