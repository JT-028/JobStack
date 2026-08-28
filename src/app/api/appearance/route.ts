import { eq } from "drizzle-orm";

import { fail, ok } from "@/lib/api-response";
import { withApiHandler } from "@/lib/api-route";
import { db } from "@/lib/db";
import { enforceUserApiLimit } from "@/lib/rate-limit";
import { userAppearance, type CustomThemeRecord } from "@/lib/schema";
import { requireUser } from "@/lib/session";
import {
  getOrCreateAppearance,
  type AppearancePrefs,
} from "@/lib/theme/appearance";
import {
  BUILTIN_THEME_IDS,
  isBuiltinThemeId,
  MAX_CUSTOM_THEMES,
  normalizeCustomThemes,
} from "@/lib/theme/presets";
import { appearancePatchSchema } from "@/lib/validations";

export type { AppearancePrefs };

function isActiveThemeValid(
  activeThemeId: string,
  customs: CustomThemeRecord[],
): boolean {
  if (isBuiltinThemeId(activeThemeId)) return true;
  return customs.some((t) => t.id === activeThemeId);
}

export const GET = withApiHandler(async () => {
  const user = await requireUser();
  if (!user) return fail("UNAUTHORIZED", "Sign in required", 401);
  const limited = await enforceUserApiLimit(user.id, "appearance:read", {
    max: 60,
  });
  if (limited) return limited;

  const prefs = await getOrCreateAppearance(user.id);
  return ok(prefs);
});

export const PATCH = withApiHandler(async (request: Request) => {
  const user = await requireUser();
  if (!user) return fail("UNAUTHORIZED", "Sign in required", 401);
  const limited = await enforceUserApiLimit(user.id, "appearance:write", {
    max: 20,
  });
  if (limited) return limited;

  const json = await request.json().catch(() => null);
  const parsed = appearancePatchSchema.safeParse(json);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return fail(
      "VALIDATION",
      issue?.message ?? "Invalid appearance payload",
      400,
      issue?.path.join(".") || undefined,
    );
  }

  const current = await getOrCreateAppearance(user.id);
  const nextCustoms: CustomThemeRecord[] =
    parsed.data.customThemes != null
      ? normalizeCustomThemes(parsed.data.customThemes)
      : current.customThemes;
  const nextActive = parsed.data.activeThemeId ?? current.activeThemeId;

  if (nextCustoms.length > MAX_CUSTOM_THEMES) {
    return fail(
      "VALIDATION",
      `You can save at most ${MAX_CUSTOM_THEMES} custom themes`,
      400,
      "customThemes",
    );
  }

  if (
    parsed.data.customThemes != null &&
    nextCustoms.length !== parsed.data.customThemes.length
  ) {
    return fail("VALIDATION", "Invalid custom theme payload", 400, "customThemes");
  }

  const ids = nextCustoms.map((t) => t.id);
  if (new Set(ids).size !== ids.length) {
    return fail("VALIDATION", "Custom theme ids must be unique", 400, "customThemes");
  }

  if (!isActiveThemeValid(nextActive, nextCustoms)) {
    return fail(
      "VALIDATION",
      "Active theme must be a built-in preset or one of your custom themes",
      400,
      "activeThemeId",
    );
  }

  void BUILTIN_THEME_IDS;

  await db
    .insert(userAppearance)
    .values({
      userId: user.id,
      activeThemeId: nextActive,
      customThemes: nextCustoms,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: userAppearance.userId,
      set: {
        activeThemeId: nextActive,
        customThemes: nextCustoms,
        updatedAt: new Date(),
      },
    });

  return ok({ activeThemeId: nextActive, customThemes: nextCustoms });
});
