"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { STATUS_COLORS, STATUS_LABELS } from "@/lib/statuses";
import type { StatsPayload } from "@/lib/types";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function ApplicationsByStatus({ data }: { data: StatsPayload["byStatus"] }) {
  const chartData = data.map((item) => ({
    ...item,
    label: STATUS_LABELS[item.status],
    fill: STATUS_COLORS[item.status].background,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Status breakdown</CardTitle>
      </CardHeader>
      <CardContent className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ left: 24 }}>
            <CartesianGrid stroke="#dadad3" horizontal={false} />
            <XAxis type="number" allowDecimals={false} tick={{ fill: "#62625b", fontSize: 12 }} />
            <YAxis type="category" dataKey="label" width={110} tick={{ fill: "#62625b", fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="count" radius={[0, 8, 8, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
