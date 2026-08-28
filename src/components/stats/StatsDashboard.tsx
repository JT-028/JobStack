"use client";

import { ApplicationsByStatus } from "@/components/stats/ApplicationsByStatus";
import { ApplicationsOverTime } from "@/components/stats/ApplicationsOverTime";
import { ResponseRateCard } from "@/components/stats/ResponseRateCard";
import { SourceBreakdown } from "@/components/stats/SourceBreakdown";
import { StatsOverview } from "@/components/stats/StatsOverview";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useStats } from "@/hooks/useStats";
import { useState } from "react";

const RANGES = [
  { id: "7", label: "Last 7" },
  { id: "30", label: "Last 30" },
  { id: "90", label: "Last 90" },
  { id: "custom", label: "Custom" },
] as const;

export function StatsDashboard() {
  const [range, setRange] = useState<(typeof RANGES)[number]["id"]>("30");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const isMobile = useMediaQuery("(max-width: 767px)");
  const { data, isLoading } = useStats(
    range === "custom" ? "30" : range,
    range === "custom" ? from : undefined,
    range === "custom" ? to : undefined,
  );
  const showSkeleton = isLoading && !data;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        {RANGES.map((item) => (
          <Button
            key={item.id}
            type="button"
            size="sm"
            variant={range === item.id ? "default" : "outline"}
            onClick={() => setRange(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {range === "custom" ? (
        <div className="flex flex-wrap gap-3">
          <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
          <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
        </div>
      ) : null}

      {showSkeleton ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Card key={index} className="p-4">
                <Skeleton className="mb-3 h-4 w-24" />
                <Skeleton className="h-8 w-16" />
              </Card>
            ))}
          </div>
          {isMobile ? null : (
            <div className="grid gap-4 xl:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <Card key={index} className="p-4">
                  <Skeleton className="mb-4 h-5 w-40" />
                  <Skeleton className="h-48 w-full rounded-lg" />
                </Card>
              ))}
            </div>
          )}
        </>
      ) : data ? (
        <>
          <StatsOverview totals={data.totals} />
          {isMobile ? null : (
            <div className="grid gap-4 xl:grid-cols-2">
              <ApplicationsOverTime data={data.overTime} />
              <ApplicationsByStatus data={data.byStatus} />
              <SourceBreakdown data={data.bySource} />
              <ResponseRateCard data={data.responseTime} />
            </div>
          )}
        </>
      ) : (
        <p className="text-sm text-muted-foreground">No stats yet.</p>
      )}
    </div>
  );
}
