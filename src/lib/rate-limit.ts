import { randomBytes } from "crypto";
import { and, eq, lt } from "drizzle-orm";

import { fail } from "@/lib/api-response";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/schema";

type ConsumeOptions = {
  /** Stable bucket id, e.g. `userId:applications:write` */
  key: string;
  windowSec?: number;
  max?: number;
};

/**
 * Durable per-key rate limit using the Better Auth `rateLimit` table.
 * Returns a 429 Response when exceeded, otherwise null.
 */
export async function consumeRateLimit({
  key,
  windowSec = 60,
  max = 60,
}: ConsumeOptions): Promise<Response | null> {
  const now = Date.now();
  const windowMs = windowSec * 1000;
  const bucket = `app|${key}`;

  const [row] = await db
    .select()
    .from(rateLimit)
    .where(eq(rateLimit.key, bucket))
    .limit(1);

  if (!row) {
    await db.insert(rateLimit).values({
      id: randomBytes(16).toString("hex"),
      key: bucket,
      count: 1,
      lastRequest: now,
    });
    return null;
  }

  if (now - row.lastRequest >= windowMs) {
    await db
      .update(rateLimit)
      .set({ count: 1, lastRequest: now })
      .where(eq(rateLimit.key, bucket));
    // Best-effort prune of stale buckets.
    void db
      .delete(rateLimit)
      .where(and(lt(rateLimit.lastRequest, now - 24 * 60 * 60 * 1000)))
      .catch(() => undefined);
    return null;
  }

  if (row.count >= max) {
    const retryAfter = Math.max(
      1,
      Math.ceil((row.lastRequest + windowMs - now) / 1000),
    );
    const response = fail(
      "RATE_LIMITED",
      "Too many requests. Please try again later.",
      429,
    );
    response.headers.set("Retry-After", String(retryAfter));
    return response;
  }

  await db
    .update(rateLimit)
    .set({ count: row.count + 1, lastRequest: now })
    .where(eq(rateLimit.key, bucket));

  return null;
}

export async function enforceUserApiLimit(
  userId: string,
  routeKey: string,
  opts?: { windowSec?: number; max?: number },
) {
  return consumeRateLimit({
    key: `${userId}|${routeKey}`,
    windowSec: opts?.windowSec ?? 60,
    max: opts?.max ?? 60,
  });
}
