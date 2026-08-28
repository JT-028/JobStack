"use client";

import { Main } from "@/components/layout/main";
import { OverviewChart } from "@/components/stats/OverviewChart";
import { RecentApplications } from "@/components/stats/RecentApplications";
import { StatsAnalytics } from "@/components/stats/StatsAnalytics";
import { StatsOverview } from "@/components/stats/StatsOverview";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useStats } from "@/hooks/useStats";
import { Download } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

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
  const { data, isLoading } = useStats(
    range === "custom" ? "30" : range,
    range === "custom" ? from : undefined,
    range === "custom" ? to : undefined,
  );
  const showSkeleton = isLoading && !data;

  const rangeLabel = useMemo(() => {
    if (range === "custom" && from && to) return `${from} → ${to}`;
    if (range === "custom") return "Custom range";
    return `Last ${range} days`;
  }, [from, range, to]);

  function handleDownload() {
    if (!data) {
      toast.error("Stats are still loading");
      return;
    }

    const lines = [
      "metric,value",
      `range,${rangeLabel}`,
      `total,${data.totals.total}`,
      `active,${data.totals.active}`,
      `responseRate,${data.totals.responseRate}`,
      `offerRate,${data.totals.offerRate}`,
      "",
      "status,count",
      ...data.byStatus.map((item) => `${item.status},${item.count}`),
      "",
      "week,count",
      ...data.overTime.map((item) => `${item.week},${item.count}`),
      "",
      "source,count",
      ...data.bySource.map((item) => `${item.source},${item.count}`),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `jobstack-stats-${range}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Stats downloaded");
  }

  return (
    <Main>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 space-y-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Stats</h1>
          <p className="text-sm text-muted-foreground">
            See how your search is converting over time.
          </p>
        </div>
        <div className="-mx-1 flex max-w-full items-center gap-2 overflow-x-auto px-1 pb-1">
          {RANGES.map((item) => (
            <Button
              key={item.id}
              type="button"
              size="sm"
              variant={range === item.id ? "default" : "outline"}
              onClick={() => setRange(item.id)}
              className="shrink-0"
            >
              {item.label}
            </Button>
          ))}
          <Button type="button" size="sm" onClick={handleDownload} className="shrink-0">
            <Download data-icon="inline-start" />
            <span className="hidden sm:inline">Download</span>
          </Button>
        </div>
      </div>

      {range === "custom" ? (
        <div className="mb-4 flex flex-wrap gap-3">
          <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
          <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
        </div>
      ) : null}

      <Tabs defaultValue="overview" className="space-y-4">
        <div className="w-full overflow-x-auto pb-2">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="reports" disabled>
              Reports
            </TabsTrigger>
            <TabsTrigger value="notifications" disabled>
              Notifications
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview" className="space-y-4">
          {showSkeleton ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Card key={index}>
                    <CardHeader className="pb-2">
                      <Skeleton className="h-4 w-24" />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-8 w-16" />
                      <Skeleton className="mt-2 h-3 w-28" />
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-7">
                <Card className="col-span-1 lg:col-span-4">
                  <CardHeader>
                    <Skeleton className="h-5 w-28" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-[350px] w-full rounded-lg" />
                  </CardContent>
                </Card>
                <Card className="col-span-1 lg:col-span-3">
                  <CardHeader>
                    <Skeleton className="h-5 w-36" />
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Skeleton key={index} className="h-10 w-full" />
                    ))}
                  </CardContent>
                </Card>
              </div>
            </>
          ) : data ? (
            <>
              <StatsOverview totals={data.totals} />
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-7">
                <Card className="col-span-1 lg:col-span-4">
                  <CardHeader>
                    <CardTitle>Overview</CardTitle>
                    <CardDescription>
                      Applications submitted across {rangeLabel.toLowerCase()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="ps-2">
                    <OverviewChart data={data.overTime} />
                  </CardContent>
                </Card>
                <Card className="col-span-1 lg:col-span-3">
                  <CardHeader>
                    <CardTitle>Recent applications</CardTitle>
                    <CardDescription>
                      Latest updates across your pipeline
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <RecentApplications />
                  </CardContent>
                </Card>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No stats yet.</p>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          {showSkeleton ? (
            <Card>
              <CardHeader>
                <Skeleton className="h-5 w-40" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-[300px] w-full rounded-lg" />
              </CardContent>
            </Card>
          ) : data ? (
            <StatsAnalytics data={data} />
          ) : (
            <p className="text-sm text-muted-foreground">No analytics yet.</p>
          )}
        </TabsContent>
      </Tabs>
    </Main>
  );
}
