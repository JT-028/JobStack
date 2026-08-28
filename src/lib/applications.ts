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

export async function replaceApplicationTags(
  applicationId: string,
  tagIds: string[],
) {
  await db
    .delete(jobApplicationTags)
    .where(eq(jobApplicationTags.applicationId, applicationId));

  if (tagIds.length === 0) return;

  await db.insert(jobApplicationTags).values(
    tagIds.map((tagId) => ({ applicationId, tagId })),
  );
}

export async function ensureTags(
  userId: string,
  names: string[],
): Promise<string[]> {
  const created: string[] = [];
  for (const raw of names) {
    const name = raw.trim();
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
