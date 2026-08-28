"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { StatsPayload } from "@/lib/types";
import { Briefcase, CheckCircle2, MessageSquareReply, Target } from "lucide-react";

const CARDS = [
  {
    key: "total" as const,
    label: "Total applications",
    suffix: "",
    icon: Briefcase,
  },
  {
    key: "active" as const,
    label: "Active pipeline",
    suffix: "",
    icon: Target,
  },
  {
    key: "responseRate" as const,
    label: "Response rate",
    suffix: "%",
    icon: MessageSquareReply,
  },
  {
    key: "offerRate" as const,
    label: "Offer rate",
    suffix: "%",
    icon: CheckCircle2,
  },
] as const;

const DELTA_KEY = {
  total: "totalDelta",
  active: "activeDelta",
  responseRate: "responseRateDelta",
  offerRate: "offerRateDelta",
} as const;

export function StatsOverview({ totals }: { totals: StatsPayload["totals"] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {CARDS.map((card) => {
        const value = totals[card.key];
        const delta = totals[DELTA_KEY[card.key]];
        const Icon = card.icon;
        return (
          <Card key={card.key}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.label}</CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {value}
                {card.suffix}
              </div>
              <p className="text-xs text-muted-foreground">
                {delta >= 0 ? "+" : ""}
                {delta}
                {card.suffix} vs prior period
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
