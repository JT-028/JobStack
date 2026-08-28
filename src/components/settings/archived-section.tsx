"use client";

import { Button } from "@/components/ui/button";
import { useApplicationMutations, useApplications } from "@/hooks/useApplications";
import { formatLocalDate } from "@/lib/format";

export function ArchivedSection() {
  const { data: archived } = useApplications({ archived: true, pageSize: 50 });
  const { restore } = useApplicationMutations();

  return (
    <div className="flex flex-col gap-2">
      {(archived?.data ?? []).length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing archived yet.</p>
      ) : (
        archived?.data.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3"
          >
            <div>
              <p className="font-medium">{item.company}</p>
              <p className="text-sm text-muted-foreground">
                {item.role} · archived {formatLocalDate(item.deletedAt)}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => restore.mutate(item.id)}
            >
              Restore
            </Button>
          </div>
        ))
      )}
    </div>
  );
}
