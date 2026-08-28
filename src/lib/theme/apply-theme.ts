import type { CoreThemeColors } from "@/lib/theme/presets";

const HEX_RE = /^#([0-9a-fA-F]{6})$/;

export function isValidHex(value: string): boolean {
  return HEX_RE.test(value.trim());
}

function parseHex(hex: string): { r: number; g: number; b: number } | null {
  const match = hex.trim().match(HEX_RE);
  if (!match) return null;
  const n = Number.parseInt(match[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/** Relative luminance 0–1 (sRGB). */
function luminance(hex: string): number {
  const rgb = parseHex(hex);
  if (!rgb) return 0;
  const lin = [rgb.r, rgb.g, rgb.b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

/** Pick black or white foreground for contrast on a solid fill. */
export function contrastingForeground(bgHex: string): string {
  return luminance(bgHex) > 0.45 ? "#0a0a0a" : "#fafafa";
}

const OVERRIDE_VARS = [
  "--background",
  "--foreground",
  "--card",
  "--card-foreground",
  "--popover",
  "--popover-foreground",
  "--primary",
  "--primary-foreground",
  "--secondary",
  "--secondary-foreground",
  "--accent",
  "--accent-foreground",
  "--muted",
  "--muted-foreground",
  "--border",
  "--input",
  "--ring",
  "--sidebar",
  "--sidebar-foreground",
  "--sidebar-primary",
  "--sidebar-primary-foreground",
  "--sidebar-accent",
  "--sidebar-accent-foreground",
  "--sidebar-border",
  "--sidebar-ring",
] as const;

/** Clear palette overrides so globals.css :root / .dark apply again. */
export function clearThemeOverrides(root: HTMLElement = document.documentElement) {
  for (const key of OVERRIDE_VARS) {
    root.style.removeProperty(key);
  }
}

/**
 * Apply core theme colors as CSS variable overrides on the document root.
 * Derived tokens (card, muted, sidebar, ring) are inferred from the core set.
 */
export function applyThemeColors(
  colors: CoreThemeColors,
  root: HTMLElement = document.documentElement,
) {
  const primaryFg = contrastingForeground(colors.primary);
  const accentFg = contrastingForeground(colors.accent);
  const bg = colors.background;
  const fg = colors.foreground;

  root.style.setProperty("--background", bg);
  root.style.setProperty("--foreground", fg);
  root.style.setProperty("--card", bg);
  root.style.setProperty("--card-foreground", fg);
  root.style.setProperty("--popover", bg);
  root.style.setProperty("--popover-foreground", fg);
  root.style.setProperty("--primary", colors.primary);
  root.style.setProperty("--primary-foreground", primaryFg);
  root.style.setProperty("--secondary", colors.accent);
  root.style.setProperty("--secondary-foreground", accentFg);
  root.style.setProperty("--accent", colors.accent);
  root.style.setProperty("--accent-foreground", accentFg);
  root.style.setProperty("--muted", colors.accent);
  root.style.setProperty("--muted-foreground", fg);
  root.style.setProperty("--border", colors.accent);
  root.style.setProperty("--input", colors.accent);
  root.style.setProperty("--ring", colors.primary);
  root.style.setProperty("--sidebar", bg);
  root.style.setProperty("--sidebar-foreground", fg);
  root.style.setProperty("--sidebar-primary", colors.primary);
  root.style.setProperty("--sidebar-primary-foreground", primaryFg);
  root.style.setProperty("--sidebar-accent", colors.accent);
  root.style.setProperty("--sidebar-accent-foreground", accentFg);
  root.style.setProperty("--sidebar-border", colors.accent);
  root.style.setProperty("--sidebar-ring", colors.primary);
}
