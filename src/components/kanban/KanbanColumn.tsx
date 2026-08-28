"use client";

import { STATUS_LABELS, type JobStatus } from "@/lib/statuses";
import type { Application } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { AddCardButton } from "./AddCardButton";
import { KanbanCard } from "./KanbanCard";

type Props = {
  status: JobStatus;
  applications: Application[];
  disabled?: boolean;
  onAdd: () => void;
  onEdit: (application: Application) => void;
  onArchive: (application: Application) => void;
  onMove?: (application: Application) => void;
};

export function KanbanColumn({
  status,
  applications,
  disabled,
  onAdd,
  onEdit,
  onArchive,
  onMove,
}: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <section
      ref={setNodeRef}
      className={cn(
        "flex w-[280px] shrink-0 flex-col rounded-2xl bg-surface-soft",
        isOver && "ring-2 ring-primary/40",
      )}
    >
      <header
        className={cn(
          "mb-3 flex items-center justify-between rounded-2xl px-3 py-3",
          ["planning", "applied", "screening", "interviewing", "offer"].includes(status)
            ? "bg-primary text-white"
            : "bg-surface-card text-ink",
        )}
      >
        <h2 className="text-sm font-semibold">{STATUS_LABELS[status]}</h2>
        <span className="text-xs opacity-80">{applications.length}</span>
      </header>

      <SortableContext items={applications.map((item) => item.id)} strategy={verticalListSortingStrategy}>
        <div className="flex min-h-40 flex-1 flex-col gap-3">
          {applications.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl px-4 py-8 text-center">
              <p className="body-sm text-ash">No applications here</p>
              <AddCardButton onClick={onAdd} />
            </div>
          ) : (
            applications.map((application) => (
              <KanbanCard
                key={application.id}
                application={application}
                disabled={disabled}
                onEdit={onEdit}
                onArchive={onArchive}
                onMove={onMove}
              />
            ))
          )}
        </div>
      </SortableContext>
    </section>
  );
}
