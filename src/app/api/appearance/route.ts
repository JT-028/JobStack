import { eq } from "drizzle-orm";

import { fail, ok } from "@/lib/api-response";
import { db } from "@/lib/db";
import { userAppearance, type CustomThemeRecord } from "@/lib/schema";
import { requireUser } from "@/lib/session";
import {
  BUILTIN_THEME_IDS,
  isBuiltinThemeId,
  MAX_CUSTOM_THEMES,
} from "@/lib/theme/presets";
import { appearancePatchSchema } from "@/lib/validations";

export type AppearancePrefs = {
  activeThemeId: string;
  customThemes: CustomThemeRecord[];
};

async function getOrCreateAppearance(userId: string): Promise<AppearancePrefs> {
  const existing = await db.query.userAppearance.findFirst({
    where: eq(userAppearance.userId, userId),
  });
  if (existing) {
    return {
      activeThemeId: existing.activeThemeId,
      customThemes: existing.customThemes ?? [],
    };
  }

  await db.insert(userAppearance).values({
    userId,
    activeThemeId: "default",
    customThemes: [],
  });

  return { activeThemeId: "default", customThemes: [] };
}

function isActiveThemeValid(
  activeThemeId: string,
  customs: CustomThemeRecord[],
): boolean {
  if (isBuiltinThemeId(activeThemeId)) return true;
  return customs.some((t) => t.id === activeThemeId);
}

export async function GET() {
  const user = await requireUser();
  if (!user) return fail("UNAUTHORIZED", "Sign in required", 401);

  const prefs = await getOrCreateAppearance(user.id);
  return ok(prefs);
}

export async function PATCH(request: Request) {
  const user = await requireUser();
  if (!user) return fail("UNAUTHORIZED", "Sign in required", 401);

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
  const nextCustoms = parsed.data.customThemes ?? current.customThemes;
  const nextActive = parsed.data.activeThemeId ?? current.activeThemeId;

  if (nextCustoms.length > MAX_CUSTOM_THEMES) {
    return fail(
      "VALIDATION",
      `You can save at most ${MAX_CUSTOM_THEMES} custom themes`,
      400,
      "customThemes",
    );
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

  // Ensure builtins list stays available for clients (not stored)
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
}
