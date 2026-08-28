"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { StatsPayload } from "@/lib/types";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function ResponseRateCard({ data }: { data: StatsPayload["responseTime"] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Response time</CardTitle>
      </CardHeader>
      <CardContent className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid stroke="#dadad3" vertical={false} />
            <XAxis dataKey="bucket" tick={{ fill: "#62625b", fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fill: "#62625b", fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="count" fill="#e60023" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
