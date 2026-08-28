import { eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { userAppearance, type CustomThemeRecord } from "@/lib/schema";
import {
  normalizeCustomThemes,
  resolveThemePalettes,
  type ModePalette,
} from "@/lib/theme/presets";

export type AppearancePrefs = {
  activeThemeId: string;
  customThemes: CustomThemeRecord[];
};

/** Resolved light/dark slices for boot script / SSR (null = Default / no overrides). */
export type AppearanceBootPayload = {
  activeThemeId: string;
  light: ModePalette | null;
  dark: ModePalette | null;
};

export async function getOrCreateAppearance(
  userId: string,
): Promise<AppearancePrefs> {
  const existing = await db.query.userAppearance.findFirst({
    where: eq(userAppearance.userId, userId),
  });
  if (existing) {
    return {
      activeThemeId: existing.activeThemeId,
      customThemes: normalizeCustomThemes(existing.customThemes ?? []),
    };
  }

  await db.insert(userAppearance).values({
    userId,
    activeThemeId: "default",
    customThemes: [],
  });

  return { activeThemeId: "default", customThemes: [] };
}

export function toBootPayload(prefs: AppearancePrefs): AppearanceBootPayload {
  const palettes = resolveThemePalettes(
    prefs.activeThemeId,
    prefs.customThemes,
  );
  return {
    activeThemeId: prefs.activeThemeId,
    light: palettes?.light ?? null,
    dark: palettes?.dark ?? null,
  };
}
