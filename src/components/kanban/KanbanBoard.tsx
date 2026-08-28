"use client";

import { ApplicationDialog } from "@/components/forms/ApplicationDialog";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useKanban } from "@/hooks/useKanban";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import {
  ACTIVE_PIPELINE_STATUSES,
  JOB_STATUSES,
  STATUS_LABELS,
  type JobStatus,
} from "@/lib/statuses";
import type { Application } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  DndContext,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useMemo, useState } from "react";
import { KanbanColumn } from "./KanbanColumn";

export function KanbanBoard() {
  const { data, isLoading, updateStatus, remove } = useKanban();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const [showArchive, setShowArchive] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Application | null>(null);
  const [mobileStatus, setMobileStatus] = useState<JobStatus>("planning");
  const [moveTarget, setMoveTarget] = useState<Application | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const applications = data?.data ?? [];

  const grouped = useMemo(() => {
    const map = Object.fromEntries(JOB_STATUSES.map((status) => [status, [] as Application[]])) as Record<
      JobStatus,
      Application[]
    >;
    for (const application of applications) {
      map[application.status].push(application);
    }
    return map;
  }, [applications]);

  const visibleStatuses = showArchive
    ? JOB_STATUSES
    : [...ACTIVE_PIPELINE_STATUSES];

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(application: Application) {
    setEditing(application);
    setDialogOpen(true);
  }

  async function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;
    const dragged = applications.find((item) => item.id === active.id);
    if (!dragged) return;

    const overStatus = (JOB_STATUSES as readonly string[]).includes(String(over.id))
      ? (over.id as JobStatus)
      : applications.find((item) => item.id === over.id)?.status;

    if (!overStatus) return;
    const columnItems = grouped[overStatus].filter((item) => item.id !== dragged.id);
    const overIndex = columnItems.findIndex((item) => item.id === over.id);
    const sortOrder = overIndex === -1 ? columnItems.length : overIndex;

    if (dragged.status !== overStatus || dragged.sortOrder !== sortOrder) {
      await updateStatus.mutateAsync({
        id: dragged.id,
        status: overStatus,
        sortOrder,
      });
    }
  }

  if (isLoading) {
    return <p className="text-ash">Loading board…</p>;
  }

  if (isMobile) {
    const columnApps = grouped[mobileStatus];
    return (
      <div className="space-y-4">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {visibleStatuses.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setMobileStatus(status)}
              className={cn(
                "min-h-11 shrink-0 rounded-full px-4 text-sm",
                mobileStatus === status ? "bg-ink text-white" : "bg-surface-card text-body",
              )}
            >
              {STATUS_LABELS[status]}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowArchive((value) => !value)}
            className={cn(
              "min-h-11 shrink-0 rounded-full px-4 text-sm",
              showArchive ? "bg-ink text-white" : "bg-canvas text-ash",
            )}
          >
            Archive
          </button>
        </div>

        <KanbanColumn
          status={mobileStatus}
          applications={columnApps}
          disabled
          onAdd={openCreate}
          onEdit={openEdit}
          onArchive={(application) => remove.mutate(application.id)}
        />

        <div className="fixed right-4 bottom-24 z-30 md:hidden">
          <Button type="button" size="icon" className="size-12" onClick={openCreate}>
            +
          </Button>
        </div>

        <Sheet open={!!moveTarget} onOpenChange={(open) => !open && setMoveTarget(null)}>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Move to…</SheetTitle>
            </SheetHeader>
            <div className="grid gap-2">
              {JOB_STATUSES.map((status) => (
                <Button
                  key={status}
                  type="button"
                  variant="secondary"
                  onClick={async () => {
                    if (!moveTarget) return;
                    await updateStatus.mutateAsync({ id: moveTarget.id, status });
                    setMoveTarget(null);
                    setMobileStatus(status);
                  }}
                >
                  {STATUS_LABELS[status]}
                </Button>
              ))}
            </div>
          </SheetContent>
        </Sheet>

        <div className="flex flex-wrap gap-2">
          {columnApps.map((application) => (
            <Button
              key={`move-${application.id}`}
              type="button"
              variant="outline"
              onClick={() => setMoveTarget(application)}
            >
              Move {application.company}
            </Button>
          ))}
        </div>

        <ApplicationDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          application={editing}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setShowArchive((value) => !value)}
          className={cn(
            "min-h-11 rounded-full px-4 text-sm",
            showArchive ? "bg-ink text-white" : "bg-surface-card text-body",
          )}
        >
          Archive
        </button>
        <Button type="button" onClick={openCreate}>
          Add application
        </Button>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={onDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-6">
          {visibleStatuses.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              applications={grouped[status]}
              onAdd={openCreate}
              onEdit={openEdit}
              onArchive={(application) => remove.mutate(application.id)}
            />
          ))}
        </div>
      </DndContext>

      <ApplicationDialog open={dialogOpen} onOpenChange={setDialogOpen} application={editing} />
    </div>
  );
}
