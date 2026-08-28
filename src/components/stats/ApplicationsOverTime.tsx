"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { StatsPayload } from "@/lib/types";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function ApplicationsOverTime({ data }: { data: StatsPayload["overTime"] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Applications over time</CardTitle>
      </CardHeader>
      <CardContent className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid stroke="#dadad3" vertical={false} />
            <XAxis dataKey="week" tick={{ fill: "#62625b", fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fill: "#62625b", fontSize: 12 }} />
            <Tooltip />
            <Line type="monotone" dataKey="count" stroke="#e60023" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
