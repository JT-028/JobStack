import { StatsDashboard } from "@/components/stats/StatsDashboard";

export default function StatsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-ink">Stats</h1>
        <p className="body-sm mt-1 text-ash">See how your search is converting over time.</p>
      </div>
      <StatsDashboard />
    </div>
  );
}
