import { fail, ok } from "@/lib/api-response";
import { withApiHandler } from "@/lib/api-route";
import { db } from "@/lib/db";
import { enforceUserApiLimit } from "@/lib/rate-limit";
import { jobTags } from "@/lib/schema";
import { requireUser } from "@/lib/session";
import { tagSchema } from "@/lib/validations";
import { and, asc, eq } from "drizzle-orm";
import { NextRequest } from "next/server";

export const GET = withApiHandler(async () => {
  const user = await requireUser();
  if (!user) return fail("UNAUTHORIZED", "Sign in required", 401);
  const limited = await enforceUserApiLimit(user.id, "tags:read", { max: 120 });
  if (limited) return limited;

  const tags = await db
    .select()
    .from(jobTags)
    .where(eq(jobTags.userId, user.id))
    .orderBy(asc(jobTags.name));

  return ok(tags);
});

export const POST = withApiHandler(async (request: NextRequest) => {
  const user = await requireUser();
  if (!user) return fail("UNAUTHORIZED", "Sign in required", 401);
  const limited = await enforceUserApiLimit(user.id, "tags:write", { max: 30 });
  if (limited) return limited;

  const json = await request.json().catch(() => null);
  const parsed = tagSchema.safeParse(json);
  if (!parsed.success) {
    return fail("VALIDATION", parsed.error.issues[0]?.message ?? "Invalid tag", 400, "name");
  }

  const existing = await db
    .select()
    .from(jobTags)
    .where(and(eq(jobTags.userId, user.id), eq(jobTags.name, parsed.data.name.trim())))
    .limit(1);

  if (existing[0]) return ok(existing[0]);

  const [tag] = await db
    .insert(jobTags)
    .values({
      userId: user.id,
      name: parsed.data.name.trim(),
      color: parsed.data.color,
    })
    .returning();

  return ok(tag);
});
