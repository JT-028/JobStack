import { ApplicationsTable } from "@/components/table/ApplicationsTable";

export default function TablePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-ink">Table</h1>
        <p className="body-sm mt-1 text-ash">Search, filter, and update applications in bulk.</p>
      </div>
      <ApplicationsTable />
    </div>
  );
}
