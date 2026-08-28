import type { AppearanceBootPayload } from "@/lib/theme/appearance";
import type { ModePalette } from "@/lib/theme/presets";

function contrastingForeground(bgHex: string): string {
  const match = /^#([0-9a-fA-F]{6})$/.exec(bgHex.trim());
  if (!match) return "#fafafa";
  const n = Number.parseInt(match[1], 16);
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  return lum > 0.45 ? "#0a0a0a" : "#fafafa";
}

function safeHex(value: string, fallback: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(value.trim()) ? value.trim() : fallback;
}

function paletteRules(colors: ModePalette): string {
  const background = safeHex(colors.background, "#ffffff");
  const foreground = safeHex(colors.foreground, "#0a0a0a");
  const primary = safeHex(colors.primary, "#2563eb");
  const accent = safeHex(colors.accent, "#dbeafe");
  const primaryFg = contrastingForeground(primary);
  const accentFg = contrastingForeground(accent);
  const bg = background;
  const fg = foreground;
  return [
    `--background:${bg}`,
    `--foreground:${fg}`,
    `--card:${bg}`,
    `--card-foreground:${fg}`,
    `--popover:${bg}`,
    `--popover-foreground:${fg}`,
    `--primary:${primary}`,
    `--primary-foreground:${primaryFg}`,
    `--secondary:${accent}`,
    `--secondary-foreground:${accentFg}`,
    `--accent:${accent}`,
    `--accent-foreground:${accentFg}`,
    `--muted:${accent}`,
    `--muted-foreground:${fg}`,
    `--border:${accent}`,
    `--input:${accent}`,
    `--ring:${primary}`,
    `--sidebar:${bg}`,
    `--sidebar-foreground:${fg}`,
    `--sidebar-primary:${primary}`,
    `--sidebar-primary-foreground:${primaryFg}`,
    `--sidebar-accent:${accent}`,
    `--sidebar-accent-foreground:${accentFg}`,
    `--sidebar-border:${accent}`,
    `--sidebar-ring:${primary}`,
  ].join(";");
}

/**
 * Server-rendered style boot: sets account theme tokens for :root and .dark
 * so next-themes class toggling works before React hydrates — no <script>.
 */
export function AppearanceBootScript({
  payload,
}: {
  payload: AppearanceBootPayload;
}) {
  if (!payload.light && !payload.dark) return null;

  const parts: string[] = [];
  if (payload.light) {
    parts.push(`:root{${paletteRules(payload.light)}}`);
  }
  if (payload.dark) {
    parts.push(`.dark{${paletteRules(payload.dark)}}`);
  }

  return (
    <style
      // Stable id so client re-applies can replace if needed later
      id="appearance-boot"
      dangerouslySetInnerHTML={{ __html: parts.join("") }}
    />
  );
}
