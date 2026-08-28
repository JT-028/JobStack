export type CoreThemeColors = {
  primary: string;
  accent: string;
  background: string;
  foreground: string;
};

export type CustomTheme = CoreThemeColors & {
  id: string;
  name: string;
};

export type BuiltinThemeId = "default" | "ocean" | "forest" | "rose" | "sunset";

export type ThemePreset = {
  id: BuiltinThemeId;
  name: string;
  description: string;
  /** null = use globals.css defaults (no overrides) */
  colors: CoreThemeColors | null;
};

export const MAX_CUSTOM_THEMES = 3;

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
      primary: "#0f766e",
      accent: "#ccfbf1",
      background: "#f0fdfa",
      foreground: "#134e4a",
    },
  },
  {
    id: "forest",
    name: "Forest",
    description: "Deep greens for focus",
    colors: {
      primary: "#166534",
      accent: "#dcfce7",
      background: "#f0fdf4",
      foreground: "#14532d",
    },
  },
  {
    id: "rose",
    name: "Rose",
    description: "Warm rose and soft blush",
    colors: {
      primary: "#be123c",
      accent: "#ffe4e6",
      background: "#fff1f2",
      foreground: "#881337",
    },
  },
  {
    id: "sunset",
    name: "Sunset",
    description: "Amber and coral energy",
    colors: {
      primary: "#c2410c",
      accent: "#ffedd5",
      background: "#fff7ed",
      foreground: "#7c2d12",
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
