import {
  ensureTags,
  loadTagsForApplications,
  replaceApplicationTags,
  serializeApplication,
} from "@/lib/applications";
import { fail, ok } from "@/lib/api-response";
import { db } from "@/lib/db";
import { dollarsToCents } from "@/lib/format";
import { jobApplications } from "@/lib/schema";
import { requireUser } from "@/lib/session";
import { applicationSchema } from "@/lib/validations";
import { and, eq } from "drizzle-orm";
import { NextRequest } from "next/server";

type RouteContext = { params: Promise<{ id: string }> };

async function getOwned(userId: string, id: string) {
  const [row] = await db
    .select()
    .from(jobApplications)
    .where(and(eq(jobApplications.id, id), eq(jobApplications.userId, userId)))
    .limit(1);
  return row ?? null;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const user = await requireUser();
  if (!user) return fail("UNAUTHORIZED", "Sign in required", 401);

  const { id } = await context.params;
  const row = await getOwned(user.id, id);
  if (!row) return fail("NOT_FOUND", "Application not found", 404);

  const tags = await loadTagsForApplications([row.id]);
  return ok(serializeApplication(row, tags.get(row.id) ?? []));
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const user = await requireUser();
  if (!user) return fail("UNAUTHORIZED", "Sign in required", 401);

  const { id } = await context.params;
  const row = await getOwned(user.id, id);
  if (!row) return fail("NOT_FOUND", "Application not found", 404);

  const json = await request.json().catch(() => null);
  if (json && typeof json === "object" && "deletedAt" in json && json.deletedAt === null) {
    const [restored] = await db
      .update(jobApplications)
      .set({ deletedAt: null, updatedAt: new Date() })
      .where(eq(jobApplications.id, id))
      .returning();
    const tags = await loadTagsForApplications([id]);
    return ok(serializeApplication(restored, tags.get(id) ?? []));
  }

  const parsed = applicationSchema.partial().safeParse(json);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return fail(
      "VALIDATION",
      issue?.message ?? "Invalid application",
      400,
      issue?.path.join("."),
    );
  }

  const input = parsed.data;
  const source =
    input.source === "Custom" ? input.customSource?.trim() || "Other" : input.source;

  const [updated] = await db
    .update(jobApplications)
    .set({
      company: input.company?.trim() ?? row.company,
      role: input.role?.trim() ?? row.role,
      jobUrl: input.jobUrl === undefined ? row.jobUrl : input.jobUrl || null,
      location:
        input.location === undefined ? row.location : input.location.trim() || null,
      salaryMin:
        input.salaryMin === undefined ? row.salaryMin : dollarsToCents(input.salaryMin),
      salaryMax:
        input.salaryMax === undefined ? row.salaryMax : dollarsToCents(input.salaryMax),
      currency: input.currency ?? row.currency,
      status: input.status ?? row.status,
      appliedAt:
        input.appliedAt === undefined
          ? row.appliedAt
          : input.appliedAt
            ? new Date(input.appliedAt)
            : null,
      notes: input.notes === undefined ? row.notes : input.notes.trim() || null,
      source: source === undefined ? row.source : source || null,
      priority: input.priority ?? row.priority,
      updatedAt: new Date(),
    })
    .where(eq(jobApplications.id, id))
    .returning();

  if (input.tagIds || input.newTags) {
    const createdTagIds = await ensureTags(user.id, input.newTags ?? []);
    const tagIds = [...new Set([...(input.tagIds ?? []), ...createdTagIds])];
    await replaceApplicationTags(id, tagIds);
  }

  const tags = await loadTagsForApplications([id]);
  return ok(serializeApplication(updated, tags.get(id) ?? []));
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const user = await requireUser();
  if (!user) return fail("UNAUTHORIZED", "Sign in required", 401);

  const { id } = await context.params;
  const row = await getOwned(user.id, id);
  if (!row) return fail("NOT_FOUND", "Application not found", 404);

  const [deleted] = await db
    .update(jobApplications)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(eq(jobApplications.id, id))
    .returning();

  return ok(serializeApplication(deleted));
}
