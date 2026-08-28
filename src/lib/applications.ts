import { and, eq, inArray } from "drizzle-orm";
import { db } from "./db";
import { jobApplicationTags, jobApplications, jobTags } from "./schema";
import type { Application, Tag } from "./types";

export function serializeApplication(
  row: typeof jobApplications.$inferSelect,
  tags: Tag[] = [],
): Application {
  return {
    ...row,
    appliedAt: row.appliedAt?.toISOString() ?? null,
    responseAt: row.responseAt?.toISOString() ?? null,
    deletedAt: row.deletedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    tags,
  };
}

export async function loadTagsForApplications(applicationIds: string[]) {
  if (applicationIds.length === 0) return new Map<string, Tag[]>();

  const rows = await db
    .select({
      applicationId: jobApplicationTags.applicationId,
      id: jobTags.id,
      name: jobTags.name,
      color: jobTags.color,
    })
    .from(jobApplicationTags)
    .innerJoin(jobTags, eq(jobApplicationTags.tagId, jobTags.id))
    .where(inArray(jobApplicationTags.applicationId, applicationIds));

  const map = new Map<string, Tag[]>();
  for (const row of rows) {
    const list = map.get(row.applicationId) ?? [];
    list.push({ id: row.id, name: row.name, color: row.color });
    map.set(row.applicationId, list);
  }
  return map;
}

export class TagOwnershipError extends Error {
  constructor() {
    super("One or more tags do not belong to this account");
    this.name = "TagOwnershipError";
  }
}

export async function replaceApplicationTags(
  applicationId: string,
  tagIds: string[],
  userId: string,
) {
  const uniqueIds = [...new Set(tagIds)];

  await db
    .delete(jobApplicationTags)
    .where(eq(jobApplicationTags.applicationId, applicationId));

  if (uniqueIds.length === 0) return;

  const owned = await db
    .select({ id: jobTags.id })
    .from(jobTags)
    .where(and(eq(jobTags.userId, userId), inArray(jobTags.id, uniqueIds)));

  if (owned.length !== uniqueIds.length) {
    throw new TagOwnershipError();
  }

  await db.insert(jobApplicationTags).values(
    owned.map((tag) => ({ applicationId, tagId: tag.id })),
  );
}

export async function ensureTags(
  userId: string,
  names: string[],
): Promise<string[]> {
  const created: string[] = [];
  for (const raw of names) {
    const name = raw.trim().slice(0, 40);
    if (!name) continue;
    const existing = await db
      .select()
      .from(jobTags)
      .where(and(eq(jobTags.userId, userId), eq(jobTags.name, name)))
      .limit(1);
    if (existing[0]) {
      created.push(existing[0].id);
      continue;
    }
    const [tag] = await db
      .insert(jobTags)
      .values({ userId, name, color: "#e60023" })
      .returning();
    created.push(tag.id);
  }
  return created;
}
