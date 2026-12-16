import { describe, expect, it } from "vitest";
import config from "../../tailwind.config";

/**
 * WCAG 2.1 AA kontrast kapısı — küçük metin için ≥ 4.5:1.
 * Değerler tailwind.config.ts'ten GERÇEK olarak okunur; burada hex kopyalanmaz.
 */

type Palette = Record<string, Record<string, string>>;

const palette = config.theme?.extend?.colors as unknown as Palette;

const hexToRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) throw new Error(`Beklenmeyen hex değeri: ${hex}`);
  return [0, 2, 4].map((i) => Number.parseInt(clean.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];
};

const toHex = ([r, g, b]: [number, number, number]) =>
  `#${[r, g, b]
    .map((v) => Math.round(v).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;

const channel = (value: number) => {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const luminance = (hex: string) => {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};

const contrastRatio = (foreground: string, background: string) => {
  const a = luminance(foreground);
  const b = luminance(background);
  const [light, dark] = a > b ? [a, b] : [b, a];
  return (light + 0.05) / (dark + 0.05);
};

/** Ön plan rengini alfa ile arka planın üzerine düzleştirir (ör. bg-amber/10). */
const overlay = (foreground: string, background: string, alpha: number) => {
  const f = hexToRgb(foreground);
  const b = hexToRgb(background);
  return toHex([0, 1, 2].map((i) => f[i] * alpha + b[i] * (1 - alpha)) as [number, number, number]);
};

const color = (group: string, key = "DEFAULT") => {
  const value = palette[group]?.[key];
  if (!value) throw new Error(`tailwind.config.ts içinde ${group}.${key} bulunamadı`);
  return value;
};

const canvas = color("canvas");
const surface = color("surface");
const canvasAlt = color("canvas-alt" in palette ? "canvas-alt" : "canvas", "alt");
const inkMuted = color("ink", "muted");
const amber = color("amber");
const amberText = color("amber", "text");
const primaryHover = color("primary", "hover");

const MIN_RATIO = 4.5;

const cases: [string, string, string][] = [
  ["ink.muted → canvas", inkMuted, canvas],
  ["ink.muted → surface", inkMuted, surface],
  ["amber.text → canvas", amberText, canvas],
  ["amber.text → surface", amberText, surface],
  ["amber.text → amber/10 etiket zemini (canvas üstü)", amberText, overlay(amber, canvas, 0.1)],
  ["primary.hover → canvas", primaryHover, canvas],
  ["primary.hover → surface", primaryHover, surface],
  ["amber → canvas.alt + %5 beyaz katman", amber, overlay("#FFFFFF", canvasAlt, 0.05)],
];

describe("WCAG AA küçük metin kontrastı (≥ 4.5:1)", () => {
  it("tailwind.config.ts renk token'ları tanımlı olmalı", () => {
    expect(inkMuted).toMatch(/^#[0-9A-Fa-f]{6}$/);
    expect(amberText).toMatch(/^#[0-9A-Fa-f]{6}$/);
    expect(primaryHover).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });

  for (const [label, foreground, background] of cases) {
    it(`${label} en az 4.5:1 olmalı`, () => {
      const ratio = contrastRatio(foreground, background);
      expect(
        ratio,
        `${label}: ${foreground} / ${background} = ${ratio.toFixed(2)}:1`,
      ).toBeGreaterThanOrEqual(MIN_RATIO);
    });
  }
});
