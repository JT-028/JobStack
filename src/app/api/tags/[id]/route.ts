import { fail, ok } from "@/lib/api-response";
import { db } from "@/lib/db";
import { jobTags } from "@/lib/schema";
import { requireUser } from "@/lib/session";
import { and, eq } from "drizzle-orm";
import { NextRequest } from "next/server";

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return fail("UNAUTHORIZED", "Sign in required", 401);

  const { id } = await context.params;
  const [tag] = await db
    .select()
    .from(jobTags)
    .where(and(eq(jobTags.id, id), eq(jobTags.userId, user.id)))
    .limit(1);

  if (!tag) return fail("NOT_FOUND", "Tag not found", 404);

  await db.delete(jobTags).where(eq(jobTags.id, id));
  return ok({ id });
}
