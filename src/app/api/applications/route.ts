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
import { JOB_STATUSES, type JobStatus } from "@/lib/statuses";
import { applicationSchema } from "@/lib/validations";
import { and, asc, desc, eq, ilike, isNotNull, isNull, or, sql } from "drizzle-orm";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const user = await requireUser();
  if (!user) return fail("UNAUTHORIZED", "Sign in required", 401);

  const { searchParams } = request.nextUrl;
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const pageSize = Math.min(1000, Math.max(1, Number(searchParams.get("pageSize") ?? 25)));
  const search = searchParams.get("search")?.trim() ?? "";
  const status = searchParams.get("status");
  const archived = searchParams.get("archived") === "1";
  const sort = searchParams.get("sort") ?? "updatedAt";
  const order = searchParams.get("order") === "asc" ? asc : desc;

  const filters = [
    eq(jobApplications.userId, user.id),
    archived ? isNotNull(jobApplications.deletedAt) : isNull(jobApplications.deletedAt),
  ];

  if (status && (JOB_STATUSES as readonly string[]).includes(status)) {
    filters.push(eq(jobApplications.status, status as JobStatus));
  }

  if (search) {
    filters.push(
      or(
        ilike(jobApplications.company, `%${search}%`),
        ilike(jobApplications.role, `%${search}%`),
        ilike(jobApplications.location, `%${search}%`),
        ilike(jobApplications.source, `%${search}%`),
      )!,
    );
  }

  const where = and(...filters);
  const sortColumn =
    sort === "company"
      ? jobApplications.company
      : sort === "appliedAt"
        ? jobApplications.appliedAt
        : sort === "status"
          ? jobApplications.status
          : sort === "sortOrder"
            ? jobApplications.sortOrder
            : jobApplications.updatedAt;

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(jobApplications)
    .where(where);

  const rows = await db
    .select()
    .from(jobApplications)
    .where(where)
    .orderBy(order(sortColumn), asc(jobApplications.company))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const tags = await loadTagsForApplications(rows.map((row) => row.id));

  return ok(
    rows.map((row) => serializeApplication(row, tags.get(row.id) ?? [])),
    {
      page,
      pageSize,
      total,
      pageCount: Math.max(1, Math.ceil(total / pageSize)),
    },
  );
}

export async function POST(request: NextRequest) {
  const user = await requireUser();
  if (!user) return fail("UNAUTHORIZED", "Sign in required", 401);

  const json = await request.json().catch(() => null);
  const parsed = applicationSchema.safeParse(json);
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
  const createdTagIds = await ensureTags(user.id, input.newTags ?? []);
  const tagIds = [...new Set([...(input.tagIds ?? []), ...createdTagIds])];

  const [{ maxOrder }] = await db
    .select({
      maxOrder: sql<number>`coalesce(max(${jobApplications.sortOrder}), 0)`,
    })
    .from(jobApplications)
    .where(
      and(
        eq(jobApplications.userId, user.id),
        eq(jobApplications.status, input.status),
        isNull(jobApplications.deletedAt),
      ),
    );

  const [created] = await db
    .insert(jobApplications)
    .values({
      userId: user.id,
      company: input.company.trim(),
      role: input.role.trim(),
      jobUrl: input.jobUrl || null,
      location: input.location?.trim() || null,
      salaryMin: dollarsToCents(input.salaryMin),
      salaryMax: dollarsToCents(input.salaryMax),
      currency: input.currency ?? "AUD",
      status: input.status,
      appliedAt: input.appliedAt ? new Date(input.appliedAt) : null,
      notes: input.notes?.trim() || null,
      source: source || null,
      priority: input.priority,
      sortOrder: maxOrder + 1,
    })
    .returning();

  await replaceApplicationTags(created.id, tagIds);
  const tags = await loadTagsForApplications([created.id]);
  return ok(serializeApplication(created, tags.get(created.id) ?? []), null);
}
