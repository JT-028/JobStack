import { loadTagsForApplications, serializeApplication } from "@/lib/applications";
import { fail, ok } from "@/lib/api-response";
import { db } from "@/lib/db";
import { activityLog, jobApplications } from "@/lib/schema";
import { requireUser } from "@/lib/session";
import { statusSchema } from "@/lib/validations";
import { and, eq } from "drizzle-orm";
import { NextRequest } from "next/server";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  const user = await requireUser();
  if (!user) return fail("UNAUTHORIZED", "Sign in required", 401);

  const { id } = await context.params;
  const json = await request.json().catch(() => null);
  const parsed = statusSchema.safeParse(json);
  if (!parsed.success) {
    return fail("VALIDATION", parsed.error.issues[0]?.message ?? "Invalid status", 400, "status");
  }

  const [row] = await db
    .select()
    .from(jobApplications)
    .where(and(eq(jobApplications.id, id), eq(jobApplications.userId, user.id)))
    .limit(1);

  if (!row) return fail("NOT_FOUND", "Application not found", 404);

  const nextStatus = parsed.data.status;
  const now = new Date();
  const appliedAt =
    !row.appliedAt && nextStatus !== "planning" ? now : row.appliedAt;
  const responseAt =
    !row.responseAt &&
    ["screening", "interviewing", "offer", "accepted", "rejected"].includes(nextStatus)
      ? now
      : row.responseAt;

  const updated = await db.transaction(async (tx) => {
    const [next] = await tx
      .update(jobApplications)
      .set({
        status: nextStatus,
        sortOrder: parsed.data.sortOrder ?? row.sortOrder,
        appliedAt,
        responseAt,
        updatedAt: now,
      })
      .where(eq(jobApplications.id, id))
      .returning();

    await tx.insert(activityLog).values({
      applicationId: id,
      userId: user.id,
      fromStatus: row.status,
      toStatus: nextStatus,
      note: parsed.data.note,
    });

    return next;
  });

  const tags = await loadTagsForApplications([id]);
  return ok(serializeApplication(updated, tags.get(id) ?? []));
}
