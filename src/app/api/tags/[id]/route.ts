import { fail, ok } from "@/lib/api-response";
import { invalidId, isUuid, withApiHandler } from "@/lib/api-route";
import { db } from "@/lib/db";
import { enforceUserApiLimit } from "@/lib/rate-limit";
import { jobTags } from "@/lib/schema";
import { requireUser } from "@/lib/session";
import { and, eq } from "drizzle-orm";
import { NextRequest } from "next/server";

export const DELETE = withApiHandler(async (
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) => {
  const user = await requireUser();
  if (!user) return fail("UNAUTHORIZED", "Sign in required", 401);
  const limited = await enforceUserApiLimit(user.id, "tags:write", { max: 30 });
  if (limited) return limited;

  const { id } = await context.params;
  if (!isUuid(id)) return invalidId();

  const [tag] = await db
    .select()
    .from(jobTags)
    .where(and(eq(jobTags.id, id), eq(jobTags.userId, user.id)))
    .limit(1);

  if (!tag) return fail("NOT_FOUND", "Tag not found", 404);

  await db
    .delete(jobTags)
    .where(and(eq(jobTags.id, id), eq(jobTags.userId, user.id)));
  return ok({ id });
});
