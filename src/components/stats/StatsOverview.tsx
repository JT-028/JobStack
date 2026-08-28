import { Card, CardContent } from "@/components/ui/card";
import type { StatsPayload } from "@/lib/types";
import { cn } from "@/lib/utils";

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
            <CardContent className="pt-5">
              <p className="body-sm text-ash">{card.label}</p>
              <p className="display-lg mt-2">
                {value}
                {card.suffix}
              </p>
              <span
                className={cn(
                  "mt-3 inline-flex min-h-11 items-center rounded-full px-3 text-xs font-semibold",
                  delta >= 0
                    ? "bg-success-pale text-success-deep"
                    : "bg-[#fee2e2] text-error",
                )}
              >
                {delta >= 0 ? "+" : ""}
                {delta}
                {card.suffix} vs prior period
              </span>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
