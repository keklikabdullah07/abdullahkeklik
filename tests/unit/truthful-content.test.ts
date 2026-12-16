import fs from "node:fs";
import path from "node:path";
import { initialProjects } from "@/data/projects";
import en from "@/locales/en.json";
import ku from "@/locales/ku.json";
import tr from "@/locales/tr.json";
import { describe, expect, it } from "vitest";

/**
 * Spec 0034 — Sade ve doğru içerik.
 * Abartılı / doğrulanamayan iddiaların hiçbir locale değerinde, proje verisinde
 * veya src altındaki hiçbir yüzey kaynak kodunda kalmadığını doğrular.
 *
 * Tarama kapsamı: src altındaki TÜM .ts / .tsx / .json dosyaları (özyinelemeli).
 * Gürültü azaltma: yorum satırları ve className öznitelik değerleri taramadan
 * önce ayıklanır (Tailwind sınıfları görünür içerik değildir).
 * Türkçe büyük/küçük harf: "KIDEMLİ" gibi yazımları yakalamak için metin hem
 * orijinal haliyle hem de toLocaleLowerCase("tr") ile test edilir.
 */

function collectStrings(value: unknown, trail: string, out: string[]): void {
  if (typeof value === "string") {
    out.push(`${trail} :: ${value}`);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, i) => collectStrings(item, `${trail}[${i}]`, out));
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      collectStrings(child, `${trail}.${key}`, out);
    }
  }
}

interface Rule {
  label: string;
  pattern: RegExp;
  /** Kuralın yakalaması gereken örnek ihlal — öz-test bu metni doğrular. */
  sample: string;
}

// Tüm içerik (sözlük değerleri, proje verisi ve kaynak kod) için kurallar.
// Kaynak kodda className gürültüsünü dışlamak adına eşleşmeler tam kelime sınırlıdır.
const RULES: Rule[] = [
  { label: "Rust", pattern: /\bRust\b/i, sample: "Rust ile yazıldı" },
  { label: "WASM", pattern: /\bWASM\b/i, sample: "WASM modülü" },
  { label: "WebAssembly", pattern: /\bwebassembly\b/i, sample: "WebAssembly derlemesi" },
  { label: "Kafka", pattern: /\bKafka\b/i, sample: "Kafka kümesi" },
  { label: "Golang", pattern: /\bGolang\b/i, sample: "Golang servisi" },
  { label: "Awwwards", pattern: /\bAwwwards\b/i, sample: "Awwwards ödülü" },
  { label: "Nippon", pattern: /\bNippon\b/i, sample: "Nippon tasarımı" },
  { label: "Zero-GC", pattern: /zero[-\s]?gc/i, sample: "zero-GC" },
  { label: "60 FPS", pattern: /\b60\s*FPS\b/i, sample: "60 FPS" },
  { label: "Kıdemli", pattern: /\bkıdemli\b/i, sample: "KIDEMLİ GELİŞTİRİCİ" },
  { label: "Senior", pattern: /\bsenior\b/i, sample: "Senior Engineer" },
  { label: "Studio", pattern: /\bstudio\b/i, sample: "Studio" },
  { label: "kriptografi", pattern: /kriptograf\w*/i, sample: "kriptografi" },
  { label: "cryptograph", pattern: /cryptograph\w*/i, sample: "cryptography" },
  { label: "Q1-Q2", pattern: /\bQ[1-4]\s*[-–]\s*Q[1-4]\b/i, sample: "Q1-Q2" },
  { label: "yüzde iddiası", pattern: /%\s*\d+|\d+\s*%/, sample: "%40 daha hızlı" },
  { label: "yasal uyumluluk", pattern: /yasal\s+uyumluluk/i, sample: "yasal uyumluluk" },
  { label: "sıfır hata", pattern: /sıfır\s+hata/i, sample: "sıfır hata" },
  {
    label: "zero-runtime errors",
    pattern: /zero[-\s]?runtime[-\s]?errors?/i,
    sample: "zero-runtime errors",
  },
  { label: "dağıtık sistem", pattern: /dağıt[ıi]k\s+sistem/i, sample: "dağıtık sistem" },
  {
    label: "distributed system",
    pattern: /distributed\s+systems?/i,
    sample: "distributed systems",
  },
  {
    // "N olay / saniye" biçimindeki throughput iddiaları.
    label: "olay/saniye",
    pattern: /\b\d[\d.,]*\s*(olay|olaylar|event|events)\b/i,
    sample: "10.000 olay / saniye",
  },
  {
    // "N ms" gecikme iddiası. Kural daraltıldı: yalnızca gecikme/latency
    // bağlamında eşleşir; animasyon süresi veya timeout gibi görünür olmayan
    // kod değerleri (ör. "duration-200", "300ms animasyon") eşleşmez.
    label: "ms gecikme iddiası",
    pattern:
      /(\d+\s*ms)[^.\n]{0,40}(gecikme|latency|yanıt|response)|(gecikme|latency|yanıt süresi|response time|p95|p99)[^.\n]{0,40}(\d+\s*ms)/i,
    sample: "Ortalama gecikme 120 ms",
  },
  {
    label: "KVKK/GDPR/WCAG iddiası",
    pattern: /\b(KVKK|GDPR|WCAG)\b/i,
    sample: "KVKK uyumlu",
  },
  { label: "vaka analizi", pattern: /vaka\s+analiz\w*/i, sample: "vaka analizi" },
  // "Go" yalnızca büyük yazımlı tek kelime olarak yasak (ör. "go", "Google", "Gothic" eşleşmez).
  { label: "Go", pattern: /\bGo\b/, sample: "Go dili" },
];

/** Bir metnin kuralı ihlal edip etmediğini iki yazım varyantıyla sınar. */
function violates(text: string, rule: Rule): boolean {
  return rule.pattern.test(text) || rule.pattern.test(text.toLocaleLowerCase("tr"));
}

// --- src özyinelemeli tarama altyapısı -------------------------------------

const SRC_ROOT = path.resolve(process.cwd(), "src");

function collectSourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectSourceFiles(full, out);
    } else if (/\.(ts|tsx|json)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

const BACKTICK = "\x60";

/** className="..." / className={'...'} / className={...} değerlerini ayıklar. */
function stripClassNameValues(source: string): string {
  let out = "";
  let i = 0;

  while (i < source.length) {
    const idx = source.indexOf("className", i);
    if (idx === -1) {
      out += source.slice(i);
      break;
    }

    out += source.slice(i, idx);
    let j = idx + "className".length;
    while (j < source.length && /\s/.test(source[j])) j++;

    if (source[j] !== "=") {
      out += source.slice(idx, j);
      i = j;
      continue;
    }

    j++;
    while (j < source.length && /\s/.test(source[j])) j++;

    const quote = source[j];
    if (quote === '"' || quote === "'" || quote === BACKTICK) {
      j++;
      while (j < source.length && source[j] !== quote) {
        if (source[j] === "\\") j++;
        j++;
      }
      j++;
      out += 'className=""';
      i = j;
      continue;
    }

    if (quote === "{") {
      let depth = 0;
      let k = j;
      for (; k < source.length; k++) {
        if (source[k] === "{") depth++;
        else if (source[k] === "}") {
          depth--;
          if (depth === 0) {
            k++;
            break;
          }
        }
      }
      out += "className={}";
      i = k;
      continue;
    }

    out += source.slice(idx, j);
    i = j;
  }

  return out;
}

/** Blok ve satır yorumlarını ayıklar; "https://" gibi dizgileri korur. */
function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:\\"'\x60])\/\/[^\n]*/g, "$1");
}

function normalizeForScan(source: string): string {
  return stripComments(stripClassNameValues(source));
}

const localeValues: { lang: string; entries: string[] }[] = [
  { lang: "tr", entries: [] },
  { lang: "en", entries: [] },
  { lang: "ku", entries: [] },
];
collectStrings(tr, "tr", localeValues[0].entries);
collectStrings(en, "en", localeValues[1].entries);
collectStrings(ku, "ku", localeValues[2].entries);

const projectValues: string[] = [];
collectStrings(initialProjects, "initialProjects", projectValues);

const scannedSources = collectSourceFiles(SRC_ROOT)
  .sort()
  .map((full) => ({
    relPath: path.relative(process.cwd(), full).split(path.sep).join("/"),
    content: normalizeForScan(fs.readFileSync(full, "utf-8")),
  }));

/** Mevcut içerikte kural ihlallerini toplar. */
function collectSourceViolations(): string[] {
  const violations: string[] = [];

  for (const { relPath, content } of scannedSources) {
    for (const rule of RULES) {
      if (violates(content, rule)) {
        violations.push(`${relPath}: ${rule.label}`);
      }
    }
  }

  return violations;
}

const DELETED_PUBLIC_FILES = [
  "public/works-chukar-detail.png",
  "public/editorial-bio-preview.png",
  "public/parca-4.png",
  "public/manifesto-parca-3.png",
  "public/curated-works-parca-2.png",
  "public/hero-parca-1.png",
  "public/live-view-check.png",
  "public/clean-hero-preview.png",
  "public/abdullah-keklik-mockup.jpg",
  "public/mockup.jpg",
];

describe("Spec 0034 — sade ve doğru içerik (abartılı iddia taraması)", () => {
  it("locale sözlüklerinde abartılı veya doğrulanamayan iddia bulunmamalıdır", () => {
    const violations: string[] = [];

    for (const { lang, entries } of localeValues) {
      for (const entry of entries) {
        for (const rule of RULES) {
          if (violates(entry, rule)) {
            violations.push(`[${lang}] ${rule.label} -> ${entry}`);
          }
        }
      }
    }

    expect(violations, violations.join("\n")).toEqual([]);
  });

  it("proje verisinde abartılı veya doğrulanamayan iddia bulunmamalıdır", () => {
    const violations: string[] = [];

    for (const entry of projectValues) {
      for (const rule of RULES) {
        if (violates(entry, rule)) {
          violations.push(`${rule.label} -> ${entry}`);
        }
      }
    }

    expect(violations, violations.join("\n")).toEqual([]);
  });

  it("src altındaki tüm .ts/.tsx/.json dosyaları taramaya dahil edilir", () => {
    const relPaths = scannedSources.map((source) => source.relPath);

    expect(relPaths.length).toBeGreaterThan(3);
    for (const expected of [
      "src/app/layout.tsx",
      "src/app/works/[slug]/not-found.tsx",
      "src/app/works/[slug]/page.tsx",
      "src/components/CuratedWorks.tsx",
      "src/components/EditorialBio.tsx",
      "src/data/projects.ts",
      "src/locales/tr.json",
      "src/locales/en.json",
      "src/locales/ku.json",
    ]) {
      expect(relPaths, `${expected} taramada olmalı`).toContain(expected);
    }

    // src altındaki her .ts/.tsx/.json dosyası gerçekten kapsamda olmalı.
    const onDisk = collectSourceFiles(SRC_ROOT).length;
    expect(relPaths.length).toBe(onDisk);
  });

  it("src kaynaklarında abartılı veya doğrulanamayan iddia bulunmamalıdır", () => {
    const violations = collectSourceViolations();

    expect(violations, violations.join("\n")).toEqual([]);
  });

  it("her kural örnek ihlali yakalar ve mevcut içerik her kuraldan temizdir", () => {
    const currentViolations = collectSourceViolations();

    for (const rule of RULES) {
      expect(
        violates(rule.sample, rule),
        `kural örnek ihlali yakalayamadı: ${rule.label} -> ${rule.sample}`,
      ).toBe(true);

      expect(
        currentViolations.filter((entry) => entry.endsWith(`: ${rule.label}`)),
        `mevcut içerik kuralı tetikledi: ${rule.label}`,
      ).toEqual([]);
    }
  });

  it("Türkçe büyük harfli 'KIDEMLİ' toLocaleLowerCase('tr') ile yakalanır", () => {
    const rule = RULES.find((candidate) => candidate.label === "Kıdemli");
    expect(rule).toBeDefined();
    if (!rule) return;

    expect(violates("KIDEMLİ GELİŞTİRİCİ", rule)).toBe(true);
    expect("KIDEMLİ".toLocaleLowerCase("tr")).toBe("kıdemli");
  });

  it("daraltılmış kurallar meşru görünmeyen kodu ve masum kelimeleri işaretlemez", () => {
    const goRule = RULES.find((candidate) => candidate.label === "Go");
    const msRule = RULES.find((candidate) => candidate.label === "ms gecikme iddiası");
    expect(goRule).toBeDefined();
    expect(msRule).toBeDefined();
    if (!goRule || !msRule) return;

    for (const text of [
      "Google Analytics, Gothic ve cargo kullanımı",
      "django ve algoritma",
      "kıdem",
    ]) {
      expect(violates(text, goRule), `Go kuralı yanlış pozitif: ${text}`).toBe(false);
    }

    for (const text of [
      "transition-all duration-200",
      "setTimeout(() => {}, 500)",
      "animasyon 300ms sürer",
    ]) {
      expect(violates(text, msRule), `ms kuralı yanlış pozitif: ${text}`).toBe(false);
    }
  });

  it("yorum ve className gürültüsü ayıklanır, görünür metin korunur", () => {
    const sample = [
      '<div className="kıdemli senior rust">',
      "  {/* kıdemli yorum satırı */}",
      "  // kıdemli satır yorumu",
      "  <span>Görünür metin</span>",
      "</div>",
    ].join("\n");

    const normalized = normalizeForScan(sample);

    expect(normalized).not.toContain("kıdemli");
    expect(normalized).toContain("Görünür metin");

    const visibleViolation = normalizeForScan("<p>Kıdemli geliştirici</p>");
    const rule = RULES.find((candidate) => candidate.label === "Kıdemli");
    expect(rule).toBeDefined();
    if (!rule) return;
    expect(violates(visibleViolation, rule)).toBe(true);
  });

  it("silinen on public dosyası artık mevcut değildir", () => {
    const stillPresent = DELETED_PUBLIC_FILES.filter((relPath) =>
      fs.existsSync(path.resolve(process.cwd(), relPath)),
    );

    expect(stillPresent, `hâlâ mevcut: ${stillPresent.join(", ")}`).toEqual([]);
    expect(DELETED_PUBLIC_FILES.length).toBe(10);
  });

  it("proje verisi taraması iç içe (üç dilli) metinleri de kapsar (Spec 0036)", () => {
    // Üç dilli alanlar iç içe nesnedir; tarama her dildeki metni ayrı ayrı görmelidir.
    for (const trail of [
      "initialProjects[0].tagline.tr ::",
      "initialProjects[0].tagline.en ::",
      "initialProjects[0].tagline.ku ::",
      "initialProjects[0].description.en ::",
      "initialProjects[0].discipline.ku ::",
    ]) {
      expect(
        projectValues.some((entry) => entry.startsWith(trail)),
        `${trail} taramada bulunmalı`,
      ).toBe(true);
    }

    // Öz-test: iç içe bir ihlal taramada gerçekten yakalanır.
    const nested: string[] = [];
    collectStrings({ tagline: { en: "Rust ile yazıldı" } }, "ornek", nested);
    const rustRule = RULES.find((rule) => rule.label === "Rust");
    expect(rustRule).toBeDefined();
    if (!rustRule) return;
    expect(nested.some((entry) => violates(entry, rustRule))).toBe(true);
  });
});
