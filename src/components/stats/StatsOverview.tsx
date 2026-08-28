import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { StatsPayload } from "@/lib/types";

const CARDS = [
  { key: "total", label: "Total applications", suffix: "" },
  { key: "active", label: "Active pipeline", suffix: "" },
  { key: "responseRate", label: "Response rate", suffix: "%" },
  { key: "offerRate", label: "Offer rate", suffix: "%" },
] as const;

const DELTA_KEY = {
  total: "totalDelta",
  active: "activeDelta",
  responseRate: "responseRateDelta",
  offerRate: "offerRateDelta",
} as const;

export function StatsOverview({ totals }: { totals: StatsPayload["totals"] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {CARDS.map((card) => {
        const value = totals[card.key];
        const delta = totals[DELTA_KEY[card.key]];
        return (
          <Card key={card.key}>
            <CardContent className="pt-1">
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight">
                {value}
                {card.suffix}
              </p>
              <Badge variant="secondary" className="mt-3">
                {delta >= 0 ? "+" : ""}
                {delta}
                {card.suffix} vs prior period
              </Badge>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
