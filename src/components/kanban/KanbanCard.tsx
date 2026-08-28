"use client";

import { Button } from "@/components/ui/button";
import { daysElapsed } from "@/lib/format";
import { companyColor } from "@/lib/statuses";
import type { Application } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Archive, ExternalLink, MapPin, Pencil } from "lucide-react";

const PRIORITY_DOT: Record<number, string> = {
  1: "bg-primary",
  2: "bg-[#d97706]",
  3: "bg-ash",
};

type Props = {
  application: Application;
  disabled?: boolean;
  onEdit: (application: Application) => void;
  onArchive: (application: Application) => void;
  onMove?: (application: Application) => void;
};

export function KanbanCard({ application, disabled, onEdit, onArchive, onMove }: Props) {
  const sortable = useSortable({ id: application.id, disabled });
  const days = daysElapsed(application.appliedAt ?? application.createdAt);
  const dragProps = disabled
    ? {}
    : { ...sortable.attributes, ...sortable.listeners };

  return (
    <article
      ref={sortable.setNodeRef}
      style={{
        transform: CSS.Transform.toString(sortable.transform),
        transition: sortable.transition,
      }}
      {...dragProps}
      className={cn(
        "group overflow-hidden rounded-2xl bg-surface-card",
        sortable.isDragging && "opacity-60",
      )}
    >
      <div className="h-2 w-full" style={{ backgroundColor: companyColor(application.company) }} />
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="heading-md">{application.company}</h3>
            <p className="body-sm">{application.role}</p>
          </div>
          <span
            className={cn(
              "mt-1 size-2.5 rounded-full",
              PRIORITY_DOT[application.priority ?? 2],
            )}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {application.location ? (
            <span className="inline-flex min-h-11 items-center gap-1 rounded-full bg-canvas px-3 text-xs text-label">
              <MapPin className="size-3.5" />
              {application.location}
            </span>
          ) : null}
          {application.source ? (
            <span className="inline-flex min-h-11 items-center rounded-full bg-canvas px-3 text-xs text-label">
              {application.source}
            </span>
          ) : null}
        </div>

        <p className="body-sm text-ash">
          {days == null ? "Just added" : `${days} day${days === 1 ? "" : "s"} ago`}
        </p>

        {application.tags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {application.tags.map((tag) => (
              <span
                key={tag.id}
                className="rounded-full px-2.5 py-1 text-xs text-white"
                style={{ backgroundColor: tag.color }}
              >
                {tag.name}
              </span>
            ))}
          </div>
        ) : null}

        <div className="flex justify-end gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100">
          <Button type="button" size="icon" variant="ghost" onClick={() => onEdit(application)}>
            <Pencil />
            <span className="sr-only">Edit</span>
          </Button>
          {application.jobUrl ? (
            <Button type="button" size="icon" variant="ghost" asChild>
              <a href={application.jobUrl} target="_blank" rel="noreferrer">
                <ExternalLink />
                <span className="sr-only">Open job URL</span>
              </a>
            </Button>
          ) : null}
          {onMove ? (
            <Button type="button" variant="outline" onClick={() => onMove(application)}>
              Move to…
            </Button>
          ) : null}
          <Button type="button" size="icon" variant="ghost" onClick={() => onArchive(application)}>
            <Archive />
            <span className="sr-only">Archive</span>
          </Button>
        </div>
      </div>
    </article>
  );
}
