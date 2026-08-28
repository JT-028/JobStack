"use client";

import { Badge } from "@/components/reui/badge";
import {
  KanbanColumn as ReuiKanbanColumn,
  KanbanColumnContent,
  KanbanColumnHandle,
} from "@/components/reui/kanban";
import { Button } from "@/components/ui/button";
import { STATUS_LABELS, type JobStatus } from "@/lib/statuses";
import type { Application } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ChevronsLeft, GripVertical, Plus } from "lucide-react";
import { KanbanCard } from "./KanbanCard";
import { STATUS_ICON, STATUS_ICON_CLASS } from "./status-meta";

type Props = {
  status: JobStatus;
  applications: Application[];
  collapsed?: boolean;
  isOverlay?: boolean;
  fullWidth?: boolean;
  onToggle: () => void;
  onAdd: () => void;
  onEdit: (application: Application) => void;
  onArchive: (application: Application) => void;
};

function isCollapseChromeClick(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  // Cards, buttons, links, inputs, drag handles — never collapse.
  if (
    target.closest(
      [
        "button",
        "a",
        "input",
        "textarea",
        "select",
        "[role='button']",
        "[data-slot='kanban-item']",
        "[data-slot='kanban-item-handle']",
        "[data-slot='kanban-column-handle']",
      ].join(","),
    )
  ) {
    return false;
  }
  return true;
}

export function KanbanColumn({
  status,
  applications,
  collapsed,
  isOverlay,
  fullWidth,
  onToggle,
  onAdd,
  onEdit,
  onArchive,
}: Props) {
  const Icon = STATUS_ICON[status];
  const iconClass = STATUS_ICON_CLASS[status];

  if (collapsed) {
    return (
      <ReuiKanbanColumn value={status} className="h-full min-h-[32rem] w-12 shrink-0">
        <KanbanColumnHandle
          className="flex h-full flex-col items-center gap-3 rounded-xl bg-muted/60 px-1 py-3 opacity-100 hover:bg-muted"
          onClick={onToggle}
        >
          <Icon className={cn("size-4 shrink-0", iconClass)} />
          <span className="flex flex-1 items-center justify-center text-[11px] font-medium tracking-wide text-muted-foreground [writing-mode:vertical-rl] rotate-180">
            {STATUS_LABELS[status]}
          </span>
          <span className="text-xs tabular-nums text-muted-foreground">{applications.length}</span>
        </KanbanColumnHandle>
        <KanbanColumnContent value={status} className="hidden" />
      </ReuiKanbanColumn>
    );
  }

  return (
    <ReuiKanbanColumn
      value={status}
      className={cn(
        "h-full shrink-0",
        fullWidth ? "w-full min-w-0 min-h-[20rem]" : "min-h-[32rem] w-[280px]",
      )}
    >
      <div
        className={cn(
          "group flex h-full cursor-pointer flex-col rounded-xl bg-muted/60 p-2",
          fullWidth ? "min-h-[20rem]" : "min-h-[32rem]",
        )}
        onClick={(event) => {
          if (!isCollapseChromeClick(event.target)) return;
          onToggle();
        }}
      >
        <header className="mb-2 flex items-center gap-2 px-1 py-1">
          <Icon className={cn("size-4 shrink-0", iconClass)} />
          <h2 className="min-w-0 flex-1 truncate text-sm font-semibold">
            {STATUS_LABELS[status]}
          </h2>
          <Badge variant="outline" size="sm">
            {applications.length}
          </Badge>
          {fullWidth ? null : (
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              onClick={onToggle}
              aria-label={`Collapse ${STATUS_LABELS[status]}`}
              className={cn(
                "opacity-0 transition-opacity",
                "pointer-events-none group-hover:pointer-events-auto group-hover:opacity-100",
                "focus-visible:pointer-events-auto focus-visible:opacity-100",
                "group-focus-within:pointer-events-auto group-focus-within:opacity-100",
              )}
            >
              <ChevronsLeft />
            </Button>
          )}
          {fullWidth ? null : (
            <KanbanColumnHandle asChild className="opacity-100">
              <Button type="button" size="icon-xs" variant="ghost" aria-label="Reorder column">
                <GripVertical />
              </Button>
            </KanbanColumnHandle>
          )}
        </header>

        <KanbanColumnContent
          value={status}
          className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-0.5"
        >
          {applications.map((application) => (
            <KanbanCard
              key={application.id}
              application={application}
              asHandle={!isOverlay}
              isOverlay={isOverlay}
              onEdit={onEdit}
              onArchive={onArchive}
            />
          ))}
        </KanbanColumnContent>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="mt-2 h-9 w-full rounded-lg bg-background/50 text-muted-foreground hover:text-foreground"
          onClick={onAdd}
        >
          <Plus />
          <span className="sr-only">Add to {STATUS_LABELS[status]}</span>
        </Button>
      </div>
    </ReuiKanbanColumn>
  );
}
