export type ModePalette = {
  primary: string;
  accent: string;
  background: string;
  foreground: string;
};

export type ThemePalettes = {
  light: ModePalette;
  dark: ModePalette;
};

export type CustomTheme = ThemePalettes & {
  id: string;
  name: string;
};

/** Legacy flat theme shape stored before dual palettes. */
export type FlatThemeColors = ModePalette;

export type BuiltinThemeId = "default" | "ocean" | "forest" | "rose" | "sunset";

export type ThemePreset = {
  id: BuiltinThemeId;
  name: string;
  description: string;
  /** null = use globals.css defaults (no overrides) */
  colors: ThemePalettes | null;
};

export const MAX_CUSTOM_THEMES = 3;

function parseHex(hex: string): { r: number; g: number; b: number } | null {
  const match = hex.trim().match(/^#([0-9a-fA-F]{6})$/);
  if (!match) return null;
  const n = Number.parseInt(match[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${[clamp(r), clamp(g), clamp(b)]
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("")}`;
}

/** Mix toward black (amount 0–1) or white. */
export function mixHex(hex: string, toward: "black" | "white", amount: number): string {
  const rgb = parseHex(hex);
  if (!rgb) return hex;
  const t = toward === "black" ? 0 : 255;
  return toHex(
    rgb.r + (t - rgb.r) * amount,
    rgb.g + (t - rgb.g) * amount,
    rgb.b + (t - rgb.b) * amount,
  );
}

/** Build a usable dark palette from a light one (legacy themes / new-theme defaults). */
export function deriveDarkPalette(light: ModePalette): ModePalette {
  return {
    primary: mixHex(light.primary, "white", 0.15),
    accent: mixHex(light.primary, "black", 0.65),
    background: mixHex(light.primary, "black", 0.88),
    foreground: mixHex(light.accent, "white", 0.35),
  };
}

function isHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value.trim());
}

export function isModePalette(value: unknown): value is ModePalette {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    isHexColor(v.primary) &&
    isHexColor(v.accent) &&
    isHexColor(v.background) &&
    isHexColor(v.foreground)
  );
}

export function isThemePalettes(value: unknown): value is ThemePalettes {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return isModePalette(v.light) && isModePalette(v.dark);
}

/** Flat legacy custom theme from JSONB. */
export function isFlatThemeColors(value: unknown): value is FlatThemeColors & {
  id?: string;
  name?: string;
} {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    isHexColor(v.primary) &&
    isHexColor(v.accent) &&
    isHexColor(v.background) &&
    isHexColor(v.foreground) &&
    !("light" in v && "dark" in v)
  );
}

/**
 * Normalize any stored custom theme (dual or legacy flat) into ThemePalettes + id/name.
 */
export function normalizeCustomTheme(raw: unknown): CustomTheme | null {
  if (!raw || typeof raw !== "object") return null;
  const v = raw as Record<string, unknown>;
  if (typeof v.id !== "string" || typeof v.name !== "string") return null;

  if (isModePalette(v.light) && isModePalette(v.dark)) {
    return {
      id: v.id.slice(0, 64),
      name: v.name.trim().slice(0, 40),
      light: {
        primary: v.light.primary.trim(),
        accent: v.light.accent.trim(),
        background: v.light.background.trim(),
        foreground: v.light.foreground.trim(),
      },
      dark: {
        primary: v.dark.primary.trim(),
        accent: v.dark.accent.trim(),
        background: v.dark.background.trim(),
        foreground: v.dark.foreground.trim(),
      },
    };
  }

  if (isFlatThemeColors(v) && isModePalette(v)) {
    const light: ModePalette = {
      primary: v.primary.trim(),
      accent: v.accent.trim(),
      background: v.background.trim(),
      foreground: v.foreground.trim(),
    };
    return {
      id: v.id.slice(0, 64),
      name: v.name.trim().slice(0, 40),
      light,
      dark: deriveDarkPalette(light),
    };
  }

  return null;
}

export function normalizeCustomThemes(raw: unknown): CustomTheme[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => normalizeCustomTheme(item))
    .filter((t): t is CustomTheme => t != null);
}

export const DEFAULT_CUSTOM_LIGHT: ModePalette = {
  primary: "#2563eb",
  accent: "#dbeafe",
  background: "#f8fafc",
  foreground: "#0f172a",
};

export const DEFAULT_CUSTOM_PALETTES: ThemePalettes = {
  light: DEFAULT_CUSTOM_LIGHT,
  dark: deriveDarkPalette(DEFAULT_CUSTOM_LIGHT),
};

export const BUILTIN_THEMES: ThemePreset[] = [
  {
    id: "default",
    name: "Default",
    description: "App standard slate palette",
    colors: null,
  },
  {
    id: "ocean",
    name: "Ocean",
    description: "Cool blues and teal accents",
    colors: {
      light: {
        primary: "#0f766e",
        accent: "#ccfbf1",
        background: "#f0fdfa",
        foreground: "#134e4a",
      },
      dark: {
        primary: "#2dd4bf",
        accent: "#115e59",
        background: "#042f2e",
        foreground: "#ccfbf1",
      },
    },
  },
  {
    id: "forest",
    name: "Forest",
    description: "Deep greens for focus",
    colors: {
      light: {
        primary: "#166534",
        accent: "#dcfce7",
        background: "#f0fdf4",
        foreground: "#14532d",
      },
      dark: {
        primary: "#4ade80",
        accent: "#14532d",
        background: "#052e16",
        foreground: "#dcfce7",
      },
    },
  },
  {
    id: "rose",
    name: "Rose",
    description: "Warm rose and soft blush",
    colors: {
      light: {
        primary: "#be123c",
        accent: "#ffe4e6",
        background: "#fff1f2",
        foreground: "#881337",
      },
      dark: {
        primary: "#fb7185",
        accent: "#9f1239",
        background: "#4c0519",
        foreground: "#ffe4e6",
      },
    },
  },
  {
    id: "sunset",
    name: "Sunset",
    description: "Amber and coral energy",
    colors: {
      light: {
        primary: "#c2410c",
        accent: "#ffedd5",
        background: "#fff7ed",
        foreground: "#7c2d12",
      },
      dark: {
        primary: "#fb923c",
        accent: "#9a3412",
        background: "#431407",
        foreground: "#ffedd5",
      },
    },
  },
];

export const BUILTIN_THEME_IDS = BUILTIN_THEMES.map((t) => t.id);

export function isBuiltinThemeId(id: string): id is BuiltinThemeId {
  return (BUILTIN_THEME_IDS as string[]).includes(id);
}

export function getBuiltinTheme(id: string): ThemePreset | undefined {
  return BUILTIN_THEMES.find((t) => t.id === id);
}

export function resolveThemePalettes(
  activeThemeId: string,
  customs: CustomTheme[],
): ThemePalettes | null {
  const builtin = getBuiltinTheme(activeThemeId);
  if (builtin) return builtin.colors;
  return customs.find((t) => t.id === activeThemeId) ?? null;
}
