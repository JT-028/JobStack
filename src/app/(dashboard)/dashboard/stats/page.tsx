import { StatsDashboard } from "@/components/stats/StatsDashboard";

export default function StatsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Stats</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          See how your search is converting over time.
        </p>
      </div>
      <StatsDashboard />
    </div>
  );
}
