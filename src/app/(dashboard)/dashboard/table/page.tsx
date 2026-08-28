import { ApplicationsTable } from "@/components/table/ApplicationsTable";

export default function TablePage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Table</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Search, filter, and update applications in bulk.
        </p>
      </div>
      <ApplicationsTable />
    </div>
  );
}
