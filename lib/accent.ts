// Runtime accent theming.
// The site's purple & cyan Tailwind palettes read from CSS variables
// (see tailwind.config.ts + globals.css). Picking a color rotates the hue of
// BOTH default palettes by the same amount, so every gradient/border/text
// recolors while keeping the original light↔dark shade curve and the
// purple↔cyan two-tone relationship intact.

type RGB = [number, number, number];

const PURPLE: Record<string, RGB> = {
  "50": [250, 245, 255], "100": [243, 232, 255], "200": [233, 213, 255],
  "300": [216, 180, 254], "400": [192, 132, 252], "500": [168, 85, 247],
  "600": [147, 51, 234], "700": [126, 34, 206], "800": [107, 33, 168],
  "900": [88, 28, 135], "950": [59, 7, 100],
};

const CYAN: Record<string, RGB> = {
  "50": [236, 254, 255], "100": [207, 250, 254], "200": [165, 243, 252],
  "300": [103, 232, 249], "400": [34, 211, 238], "500": [6, 182, 212],
  "600": [8, 145, 178], "700": [14, 116, 144], "800": [21, 94, 117],
  "900": [22, 78, 99], "950": [8, 51, 68],
};

// Hue of the default primary accent (purple-500 #a855f7).
const BASE_HUE = 270.9;

export const DEFAULT_ACCENT = "#a855f7";

function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  const d = max - min;
  if (d) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): RGB {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function hexToRgb(hex: string): RGB | null {
  const m = hex.replace("#", "").match(/^([0-9a-f]{6})$/i);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function setVars(name: string, pal: Record<string, RGB>, delta: number) {
  const root = document.documentElement;
  for (const shade in pal) {
    const [h, s, l] = rgbToHsl(pal[shade]);
    const [r, g, b] = hslToRgb(h + delta, s, l);
    root.style.setProperty(`--c-${name}-${shade}`, `${r} ${g} ${b}`);
  }
}

/** Recolor the whole site by rotating both accent palettes to `hex`'s hue. */
export function applyAccent(hex: string) {
  const rgb = hexToRgb(hex);
  if (!rgb) return;
  const delta = rgbToHsl(rgb)[0] - BASE_HUE;
  setVars("purple", PURPLE, delta);
  setVars("cyan", CYAN, delta);
}

/** Remove the overrides and fall back to the default purple/cyan from CSS. */
export function resetAccent() {
  const root = document.documentElement;
  for (const shade in PURPLE) {
    root.style.removeProperty(`--c-purple-${shade}`);
    root.style.removeProperty(`--c-cyan-${shade}`);
  }
}

export const ACCENT_PRESETS: { name: string; hex: string }[] = [
  { name: "Purple", hex: "#a855f7" },
  { name: "Violet", hex: "#8b5cf6" },
  { name: "Indigo", hex: "#6366f1" },
  { name: "Blue", hex: "#3b82f6" },
  { name: "Sky", hex: "#0ea5e9" },
  { name: "Teal", hex: "#14b8a6" },
  { name: "Emerald", hex: "#10b981" },
  { name: "Lime", hex: "#84cc16" },
  { name: "Amber", hex: "#f59e0b" },
  { name: "Orange", hex: "#f97316" },
  { name: "Rose", hex: "#f43f5e" },
  { name: "Fuchsia", hex: "#d946ef" },
];
