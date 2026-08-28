import { fail, ok } from "@/lib/api-response";
import { withApiHandler } from "@/lib/api-route";
import { db } from "@/lib/db";
import { enforceUserApiLimit } from "@/lib/rate-limit";
import { jobApplications } from "@/lib/schema";
import { requireUser } from "@/lib/session";
import { JOB_STATUSES } from "@/lib/statuses";
import { and, eq, gte, isNull, lte } from "drizzle-orm";
import { differenceInCalendarDays, eachWeekOfInterval, format, startOfWeek, subDays } from "date-fns";
import { NextRequest } from "next/server";

function rate(numerator: number, denominator: number) {
  if (denominator === 0) return 0;
  return Math.round((numerator / denominator) * 1000) / 10;
}

function parseDate(value: string | null): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export const GET = withApiHandler(async (request: NextRequest) => {
  const user = await requireUser();
  if (!user) return fail("UNAUTHORIZED", "Sign in required", 401);
  const limited = await enforceUserApiLimit(user.id, "stats:read", { max: 60 });
  if (limited) return limited;

  const { searchParams } = request.nextUrl;
  const range = searchParams.get("range") ?? "30";
  const fromParam = parseDate(searchParams.get("from"));
  const toParam = parseDate(searchParams.get("to"));

  const now = new Date();
  let from = subDays(now, range === "7" ? 7 : range === "90" ? 90 : 30);
  let to = now;
  if (fromParam && toParam && fromParam <= toParam) {
    from = fromParam;
    to = toParam;
  }

  // Cap custom ranges to one year to limit scan cost.
  const maxSpanMs = 366 * 24 * 60 * 60 * 1000;
  if (to.getTime() - from.getTime() > maxSpanMs) {
    from = new Date(to.getTime() - maxSpanMs);
  }

  const periodMs = Math.max(1, to.getTime() - from.getTime());
  const prevFrom = new Date(from.getTime() - periodMs);
  const prevTo = from;

  const rows = await db
    .select()
    .from(jobApplications)
    .where(
      and(
        eq(jobApplications.userId, user.id),
        isNull(jobApplications.deletedAt),
        gte(jobApplications.createdAt, prevFrom),
        lte(jobApplications.createdAt, to),
      ),
    );

  const inRange = rows.filter((row) => {
    const created = row.createdAt.getTime();
    return created >= from.getTime() && created <= to.getTime();
  });
  const inPrev = rows.filter((row) => {
    const created = row.createdAt.getTime();
    return created >= prevFrom.getTime() && created < prevTo.getTime();
  });

  const summarize = (list: typeof rows) => {
    const total = list.length;
    const active = list.filter((row) =>
      ["applied", "screening", "interviewing"].includes(row.status),
    ).length;
    const applied = list.filter(
      (row) => row.appliedAt || row.status !== "planning",
    ).length;
    const responded = list.filter((row) =>
      ["screening", "interviewing", "offer", "accepted", "rejected"].includes(row.status),
    ).length;
    const offers = list.filter((row) =>
      ["offer", "accepted"].includes(row.status),
    ).length;
    return {
      total,
      active,
      responseRate: rate(responded, applied),
      offerRate: rate(offers, applied),
    };
  };

  const current = summarize(inRange);
  const previous = summarize(inPrev);

  const byStatus = JOB_STATUSES.map((status) => ({
    status,
    count: inRange.filter((row) => row.status === status).length,
  }));

  const weeks = eachWeekOfInterval(
    { start: from, end: to },
    { weekStartsOn: 1 },
  );
  const overTime = weeks.map((week) => {
    const key = format(week, "yyyy-MM-dd");
    const count = inRange.filter((row) => {
      return format(startOfWeek(row.createdAt, { weekStartsOn: 1 }), "yyyy-MM-dd") === key;
    }).length;
    return { week: format(week, "d MMM"), count };
  });

  const sourceBuckets = ["LinkedIn", "Seek", "Referral", "Cold", "Other"] as const;
  const bySource = sourceBuckets.map((source) => ({
    source,
    count: inRange.filter((row) => {
      const value = row.source ?? "Other";
      if (source === "Other") {
        return !["LinkedIn", "Seek", "Referral", "Cold"].includes(value);
      }
      return value === source;
    }).length,
  }));

  const buckets = [
    { bucket: "<3 days", test: (days: number) => days < 3 },
    { bucket: "3–7", test: (days: number) => days >= 3 && days <= 7 },
    { bucket: "7–14", test: (days: number) => days > 7 && days <= 14 },
    { bucket: "14–30", test: (days: number) => days > 14 && days <= 30 },
    { bucket: "30+", test: (days: number) => days > 30 },
  ];

  const responseTime = buckets.map((bucket) => ({
    bucket: bucket.bucket,
    count: inRange.filter((row) => {
      if (!row.appliedAt || !row.responseAt) return false;
      const days = differenceInCalendarDays(row.responseAt, row.appliedAt);
      return bucket.test(days);
    }).length,
  }));

  return ok({
    totals: {
      ...current,
      totalDelta: current.total - previous.total,
      activeDelta: current.active - previous.active,
      responseRateDelta: Math.round((current.responseRate - previous.responseRate) * 10) / 10,
      offerRateDelta: Math.round((current.offerRate - previous.offerRate) * 10) / 10,
    },
    byStatus,
    overTime,
    bySource,
    responseTime,
  });
});
