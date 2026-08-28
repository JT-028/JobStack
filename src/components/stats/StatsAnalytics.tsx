"use client";

import type { ComponentType } from "react";
import { ApplicationsByStatus } from "@/components/stats/ApplicationsByStatus";
import { ApplicationsOverTime } from "@/components/stats/ApplicationsOverTime";
import { ResponseRateCard } from "@/components/stats/ResponseRateCard";
import { SourceBreakdown } from "@/components/stats/SourceBreakdown";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { StatsPayload } from "@/lib/types";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, BarChart3, Clock3, Layers3 } from "lucide-react";

export function StatsAnalytics({ data }: { data: StatsPayload }) {
  const areaData = data.overTime.map((item) => ({
    name: item.week,
    applications: item.count,
  }));

  const statusCount = data.byStatus.reduce((sum, item) => sum + item.count, 0);
  const sourceCount = data.bySource.length;
  const responseBuckets = data.responseTime.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Applications trend</CardTitle>
          <CardDescription>Weekly application volume for the selected range</CardDescription>
        </CardHeader>
        <CardContent className="px-6">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={areaData}>
              <XAxis
                dataKey="name"
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="applications"
                stroke="currentColor"
                className="text-primary"
                fill="currentColor"
                fillOpacity={0.15}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Tracked statuses"
          value={String(data.byStatus.filter((item) => item.count > 0).length)}
          hint={`${statusCount} applications across statuses`}
          icon={Layers3}
        />
        <MetricCard
          title="Active sources"
          value={String(sourceCount)}
          hint="Distinct sources in this range"
          icon={BarChart3}
        />
        <MetricCard
          title="Response samples"
          value={String(responseBuckets)}
          hint="Applications with response timing"
          icon={Clock3}
        />
        <MetricCard
          title="Pipeline health"
          value={`${data.totals.responseRate}%`}
          hint={`${data.totals.offerRate}% offer rate`}
          icon={Activity}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <ApplicationsOverTime data={data.overTime} />
        <ApplicationsByStatus data={data.byStatus} />
        <SourceBreakdown data={data.bySource} />
        <ResponseRateCard data={data.responseTime} />
      </div>
    </div>
  );
}

function MetricCard({
  title,
  value,
  hint,
  icon: Icon,
}: {
  title: string;
  value: string;
  hint: string;
  icon: ComponentType<{ className?: string }>;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}
