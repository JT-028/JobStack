"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  applyThemeColors,
  clearThemeOverrides,
} from "@/lib/theme/apply-theme";
import {
  BUILTIN_THEMES,
  getBuiltinTheme,
  isBuiltinThemeId,
  MAX_CUSTOM_THEMES,
  type CustomTheme,
} from "@/lib/theme/presets";

type AppearancePrefs = {
  activeThemeId: string;
  customThemes: CustomTheme[];
};

type AppThemeContextValue = {
  ready: boolean;
  activeThemeId: string;
  customThemes: CustomTheme[];
  builtins: typeof BUILTIN_THEMES;
  maxCustoms: number;
  setActiveThemeId: (id: string) => Promise<void>;
  saveCustomThemes: (themes: CustomTheme[]) => Promise<void>;
  upsertCustomTheme: (theme: CustomTheme) => Promise<void>;
  deleteCustomTheme: (id: string) => Promise<void>;
  error: string | null;
};

const AppThemeContext = createContext<AppThemeContextValue | null>(null);

function resolveColors(
  activeThemeId: string,
  customs: CustomTheme[],
): CustomTheme | null {
  const builtin = getBuiltinTheme(activeThemeId);
  if (builtin) {
    return builtin.colors
      ? { id: builtin.id, name: builtin.name, ...builtin.colors }
      : null;
  }
  return customs.find((t) => t.id === activeThemeId) ?? null;
}

function applyActive(activeThemeId: string, customs: CustomTheme[]) {
  if (typeof document === "undefined") return;
  if (activeThemeId === "default" || (isBuiltinThemeId(activeThemeId) && !getBuiltinTheme(activeThemeId)?.colors)) {
    clearThemeOverrides();
    return;
  }
  const theme = resolveColors(activeThemeId, customs);
  if (!theme) {
    clearThemeOverrides();
    return;
  }
  applyThemeColors({
    primary: theme.primary,
    accent: theme.accent,
    background: theme.background,
    foreground: theme.foreground,
  });
}

async function fetchPrefs(): Promise<AppearancePrefs> {
  const res = await fetch("/api/appearance");
  const json = await res.json();
  if (!res.ok || json.error) {
    throw new Error(json.error?.message ?? "Failed to load appearance");
  }
  return json.data as AppearancePrefs;
}

async function patchPrefs(body: Partial<AppearancePrefs>): Promise<AppearancePrefs> {
  const res = await fetch("/api/appearance", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok || json.error) {
    throw new Error(json.error?.message ?? "Failed to save appearance");
  }
  return json.data as AppearancePrefs;
}

export function AppThemeProvider({
  children,
  initial,
}: {
  children: React.ReactNode;
  initial?: AppearancePrefs | null;
}) {
  const [ready, setReady] = useState(Boolean(initial));
  const [activeThemeId, setActiveThemeIdState] = useState(
    initial?.activeThemeId ?? "default",
  );
  const [customThemes, setCustomThemes] = useState<CustomTheme[]>(
    initial?.customThemes ?? [],
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    applyActive(activeThemeId, customThemes);
  }, [activeThemeId, customThemes]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const prefs = await fetchPrefs();
        if (cancelled) return;
        setActiveThemeIdState(prefs.activeThemeId);
        setCustomThemes(prefs.customThemes);
        setReady(true);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Failed to load themes");
        setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setActiveThemeId = useCallback(
    async (id: string) => {
      const prev = activeThemeId;
      setActiveThemeIdState(id);
      setError(null);
      try {
        const prefs = await patchPrefs({ activeThemeId: id });
        setActiveThemeIdState(prefs.activeThemeId);
        setCustomThemes(prefs.customThemes);
      } catch (e) {
        setActiveThemeIdState(prev);
        setError(e instanceof Error ? e.message : "Could not update theme");
      }
    },
    [activeThemeId],
  );

  const saveCustomThemes = useCallback(
    async (themes: CustomTheme[]) => {
      if (themes.length > MAX_CUSTOM_THEMES) {
        setError(`You can save at most ${MAX_CUSTOM_THEMES} custom themes`);
        return;
      }
      const prev = customThemes;
      const prevActive = activeThemeId;
      setCustomThemes(themes);
      setError(null);
      try {
        let nextActive = activeThemeId;
        if (
          !isBuiltinThemeId(activeThemeId) &&
          !themes.some((t) => t.id === activeThemeId)
        ) {
          nextActive = "default";
          setActiveThemeIdState("default");
        }
        const prefs = await patchPrefs({
          customThemes: themes,
          activeThemeId: nextActive,
        });
        setCustomThemes(prefs.customThemes);
        setActiveThemeIdState(prefs.activeThemeId);
      } catch (e) {
        setCustomThemes(prev);
        setActiveThemeIdState(prevActive);
        setError(e instanceof Error ? e.message : "Could not save custom themes");
      }
    },
    [activeThemeId, customThemes],
  );

  const upsertCustomTheme = useCallback(
    async (theme: CustomTheme) => {
      const exists = customThemes.some((t) => t.id === theme.id);
      if (!exists && customThemes.length >= MAX_CUSTOM_THEMES) {
        setError(`You can save at most ${MAX_CUSTOM_THEMES} custom themes`);
        return;
      }
      const next = exists
        ? customThemes.map((t) => (t.id === theme.id ? theme : t))
        : [...customThemes, theme];
      const prev = customThemes;
      const prevActive = activeThemeId;
      setCustomThemes(next);
      setActiveThemeIdState(theme.id);
      setError(null);
      try {
        const prefs = await patchPrefs({
          customThemes: next,
          activeThemeId: theme.id,
        });
        setCustomThemes(prefs.customThemes);
        setActiveThemeIdState(prefs.activeThemeId);
      } catch (e) {
        setCustomThemes(prev);
        setActiveThemeIdState(prevActive);
        setError(e instanceof Error ? e.message : "Could not save custom theme");
      }
    },
    [activeThemeId, customThemes],
  );

  const deleteCustomTheme = useCallback(
    async (id: string) => {
      const next = customThemes.filter((t) => t.id !== id);
      await saveCustomThemes(next);
    },
    [customThemes, saveCustomThemes],
  );

  const value = useMemo<AppThemeContextValue>(
    () => ({
      ready,
      activeThemeId,
      customThemes,
      builtins: BUILTIN_THEMES,
      maxCustoms: MAX_CUSTOM_THEMES,
      setActiveThemeId,
      saveCustomThemes,
      upsertCustomTheme,
      deleteCustomTheme,
      error,
    }),
    [
      ready,
      activeThemeId,
      customThemes,
      setActiveThemeId,
      saveCustomThemes,
      upsertCustomTheme,
      deleteCustomTheme,
      error,
    ],
  );

  return (
    <AppThemeContext.Provider value={value}>{children}</AppThemeContext.Provider>
  );
}

export function useAppTheme() {
  const ctx = useContext(AppThemeContext);
  if (!ctx) {
    throw new Error("useAppTheme must be used within AppThemeProvider");
  }
  return ctx;
}
