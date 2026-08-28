"use client";

import { ApplicationsByStatus } from "@/components/stats/ApplicationsByStatus";
import { ApplicationsOverTime } from "@/components/stats/ApplicationsOverTime";
import { ResponseRateCard } from "@/components/stats/ResponseRateCard";
import { SourceBreakdown } from "@/components/stats/SourceBreakdown";
import { StatsOverview } from "@/components/stats/StatsOverview";
import { Input } from "@/components/ui/input";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useStats } from "@/hooks/useStats";
import { cn } from "@/lib/utils";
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {RANGES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setRange(item.id)}
            className={cn(
              "min-h-11 rounded-full px-4 text-sm",
              range === item.id ? "bg-ink text-white" : "bg-surface-card text-body",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {range === "custom" ? (
        <div className="flex flex-wrap gap-3">
          <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
          <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
        </div>
      ) : null}

      {isLoading || !data ? (
        <p className="text-ash">Loading stats…</p>
      ) : (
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
      )}
    </div>
  );
}
