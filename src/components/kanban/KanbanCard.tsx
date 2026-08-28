"use client";

import { Badge } from "@/components/reui/badge";
import {
  KanbanItem,
  KanbanItemHandle,
} from "@/components/reui/kanban";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { daysElapsed, formatSalaryRange } from "@/lib/format";
import { isSafeHttpUrl } from "@/lib/safe-redirect";
import { PRIORITY_LABELS, companyColor } from "@/lib/statuses";
import type { Application } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Archive, Briefcase, Building2, Clock3, ExternalLink, MapPin, Pencil, StickyNote } from "lucide-react";

const PRIORITY_DOT: Record<number, string> = {
  1: "bg-destructive",
  2: "bg-amber-400",
  3: "bg-muted-foreground/50",
};

type Props = {
  application: Application;
  asHandle?: boolean;
  isOverlay?: boolean;
  onEdit?: (application: Application) => void;
  onArchive?: (application: Application) => void;
};

function companyInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "?";
}

function ApplicationBody({
  application,
  onEdit,
  onArchive,
}: {
  application: Application;
  onEdit?: (application: Application) => void;
  onArchive?: (application: Application) => void;
}) {
  const days = daysElapsed(application.appliedAt ?? application.createdAt);
  const salary = formatSalaryRange(
    application.salaryMin,
    application.salaryMax,
    application.currency ?? "AUD",
  );
  const noteLine = application.notes?.split("\n").map((line) => line.trim()).find(Boolean);
  const accent = companyColor(application.company);

  return (
    <article
      className="group/card rounded-xl bg-card p-3.5 text-card-foreground ring-1 ring-foreground/10"
      onClick={() => onEdit?.(application)}
    >
      <div className="flex flex-col gap-2.5">
        <div className="flex items-start gap-2">
          <Briefcase className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
          <h3 className="line-clamp-2 text-sm font-medium leading-snug">{application.role}</h3>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Building2 className="size-3.5 shrink-0" />
          <Avatar size="sm" className="size-5">
            <AvatarFallback
              className="text-[10px] text-white"
              style={{ backgroundColor: accent }}
            >
              {companyInitials(application.company)}
            </AvatarFallback>
          </Avatar>
          <span className="line-clamp-1">{application.company}</span>
        </div>

        {salary !== "—" ? (
          <p className="text-sm font-medium tabular-nums">{salary}</p>
        ) : null}

        {application.location ? (
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" />
            <span className="line-clamp-1">{application.location}</span>
          </p>
        ) : noteLine ? (
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <StickyNote className="size-3.5 shrink-0" />
            <span className="line-clamp-1">{noteLine}</span>
          </p>
        ) : null}

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <span
              className={cn("size-2 shrink-0 rounded-full", PRIORITY_DOT[application.priority ?? 2])}
            />
            <span className="text-[11px] text-muted-foreground">
              {PRIORITY_LABELS[(application.priority ?? 2) as 1 | 2 | 3]}
            </span>
            {application.tags.slice(0, 2).map((tag) => (
              <Badge key={tag.id} variant="outline" size="sm" className="max-w-20 truncate">
                {tag.name}
              </Badge>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground tabular-nums">
            <Clock3 className="size-3" />
            {days == null ? "0d" : `${days}d`}
          </div>
        </div>

        <div className="flex justify-end gap-0.5 md:opacity-0 md:transition-opacity md:group-hover/card:opacity-100">
          {onEdit ? (
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              onClick={(event) => {
                event.stopPropagation();
                onEdit(application);
              }}
            >
              <Pencil />
              <span className="sr-only">Edit</span>
            </Button>
          ) : null}
          {isSafeHttpUrl(application.jobUrl) ? (
            <Button type="button" size="icon-xs" variant="ghost" asChild>
              <a
                href={application.jobUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => event.stopPropagation()}
              >
                <ExternalLink />
                <span className="sr-only">Open job URL</span>
              </a>
            </Button>
          ) : null}
          {onArchive ? (
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              onClick={(event) => {
                event.stopPropagation();
                onArchive(application);
              }}
            >
              <Archive />
              <span className="sr-only">Archive</span>
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function KanbanCard({
  application,
  asHandle = true,
  isOverlay,
  onEdit,
  onArchive,
}: Props) {
  const body = (
    <ApplicationBody application={application} onEdit={onEdit} onArchive={onArchive} />
  );

  return (
    <KanbanItem value={application.id}>
      {asHandle && !isOverlay ? <KanbanItemHandle>{body}</KanbanItemHandle> : body}
    </KanbanItem>
  );
}
