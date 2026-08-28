"use client";

import { ApplicationDialog } from "@/components/forms/ApplicationDialog";
import { ConfirmDialog } from "@/components/forms/ConfirmDialog";
import { KanbanCard } from "@/components/kanban/KanbanCard";
import { KanbanColumn } from "@/components/kanban/KanbanColumn";
import {
  getKanbanUiServerSnapshot,
  getKanbanUiSnapshot,
  normalizeKanbanUi,
  subscribeKanbanUi,
  writeKanbanUi,
  type KanbanUiState,
} from "@/components/kanban/ui-state";
import {
  Kanban,
  KanbanBoard as ReuiKanbanBoard,
  KanbanOverlay,
  type KanbanCommitMeta,
} from "@/components/reui/kanban";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useIsMobile } from "@/hooks/use-mobile";
import { useKanban } from "@/hooks/useKanban";
import { JOB_STATUSES, PRIORITY_LABELS, SOURCES, STATUS_LABELS, type JobStatus } from "@/lib/statuses";
import type { Application } from "@/lib/types";
import { Columns3, Filter, Plus } from "lucide-react";
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

function groupApplications(
  applications: Application[],
  order: JobStatus[],
  hidden: JobStatus[],
) {
  const visible = order.filter((status) => !hidden.includes(status));
  const map = Object.fromEntries(visible.map((status) => [status, [] as Application[]])) as Record<
    string,
    Application[]
  >;
  for (const application of applications) {
    map[application.status]?.push(application);
  }
  return map;
}

export function KanbanBoard() {
  const { data, isLoading, isError, error, updateStatus, remove } = useKanban();
  const isMobile = useIsMobile();
  const applications = useMemo(() => data?.data ?? [], [data?.data]);

  const storedUi = useSyncExternalStore(
    subscribeKanbanUi,
    getKanbanUiSnapshot,
    getKanbanUiServerSnapshot,
  );
  const ui = useMemo<KanbanUiState>(() => {
    if (!storedUi) return normalizeKanbanUi(null);
    try {
      return normalizeKanbanUi(JSON.parse(storedUi) as Partial<KanbanUiState>);
    } catch {
      return normalizeKanbanUi(null);
    }
  }, [storedUi]);
  const setUi = useCallback((updater: KanbanUiState | ((current: KanbanUiState) => KanbanUiState)) => {
    const next = typeof updater === "function" ? updater(ui) : updater;
    writeKanbanUi(next);
  }, [ui]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("");
  const [priority, setPriority] = useState("");
  const [draft, setDraft] = useState<Record<string, Application[]> | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Application | null>(null);
  const [createStatus, setCreateStatus] = useState<JobStatus | undefined>();
  const [archiveTarget, setArchiveTarget] = useState<Application | null>(null);
  const [mobileStatus, setMobileStatus] = useState<JobStatus>("planning");

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const priorityValue = priority ? Number(priority) : null;
    return applications.filter((application) => {
      if (query) {
        const haystack = `${application.company} ${application.role} ${application.location ?? ""}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (source && application.source !== source) return false;
      if (priorityValue && application.priority !== priorityValue) return false;
      return true;
    });
  }, [applications, search, source, priority]);

  const derived = useMemo(
    () => groupApplications(filtered, ui.order, ui.hidden),
    [filtered, ui.order, ui.hidden],
  );
  const columns = draft ?? derived;

  const visibleStatuses = useMemo(
    () => ui.order.filter((status) => !ui.hidden.includes(status)),
    [ui.hidden, ui.order],
  );

  const activeMobileStatus = visibleStatuses.includes(mobileStatus)
    ? mobileStatus
    : (visibleStatuses[0] ?? "planning");

  const collapsed = useMemo(() => {
    if (isMobile) {
      return new Set(visibleStatuses.filter((status) => status !== activeMobileStatus));
    }
    return new Set(ui.collapsed);
  }, [activeMobileStatus, isMobile, ui.collapsed, visibleStatuses]);

  const getItemValue = useCallback((item: Application) => item.id, []);

  function openCreate(status?: JobStatus) {
    setEditing(null);
    setCreateStatus(status);
    setDialogOpen(true);
  }

  function openEdit(application: Application) {
    setCreateStatus(undefined);
    setEditing(application);
    setDialogOpen(true);
  }

  function toggleCollapsed(status: JobStatus) {
    if (isMobile) {
      setMobileStatus(status);
      return;
    }
    setUi((current) => {
      const isCollapsed = current.collapsed.includes(status);
      return {
        ...current,
        collapsed: isCollapsed
          ? current.collapsed.filter((item) => item !== status)
          : [...current.collapsed, status],
      };
    });
  }

  function toggleHidden(status: JobStatus) {
    setUi((current) => {
      const isHidden = current.hidden.includes(status);
      return {
        ...current,
        hidden: isHidden
          ? current.hidden.filter((item) => item !== status)
          : [...current.hidden, status],
      };
    });
  }

  async function handleCommit(
    next: Record<string, Application[]>,
    meta: KanbanCommitMeta<Application>,
  ) {
    if (meta.kind === "column") {
      const nextOrder = [
        ...Object.keys(next).filter((key): key is JobStatus =>
          (JOB_STATUSES as readonly string[]).includes(key),
        ),
        ...ui.order.filter((status) => !Object.keys(next).includes(status)),
      ];
      setUi((current) => ({ ...current, order: nextOrder }));
      setDraft(null);
      return;
    }

    const moved = next[meta.overContainer]?.[meta.overIndex];
    if (!moved) {
      setDraft(null);
      return;
    }

    const nextStatus = meta.overContainer as JobStatus;
    const unchanged =
      moved.status === nextStatus &&
      moved.sortOrder === meta.overIndex &&
      meta.activeContainer === meta.overContainer;

    if (unchanged) {
      setDraft(null);
      return;
    }

    try {
      await updateStatus.mutateAsync({
        id: moved.id,
        status: nextStatus,
        sortOrder: meta.overIndex,
      });
    } catch (commitError) {
      toast.error(commitError instanceof Error ? commitError.message : "Could not move application");
    } finally {
      // Cache is already patched in onMutate, so derived matches the drop target.
      setDraft(null);
    }
  }

  const filtersActive = Boolean(search || source || priority);

  if (isLoading && !data) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Skeleton className="h-6 w-36" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-28" />
          </div>
        </div>
        <div className="flex gap-3 overflow-hidden">
          {Array.from({ length: 2 }).map((_, index) => (
            <Skeleton key={`col-${index}`} className="h-[calc(100svh-9rem)] min-h-[32rem] w-[280px] shrink-0 rounded-xl" />
          ))}
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={`rail-${index}`} className="h-[calc(100svh-9rem)] min-h-[32rem] w-12 shrink-0 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        {error instanceof Error ? error.message : "Could not load the board."}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold tracking-tight">Workflow Board</h2>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={filtersOpen || filtersActive ? "secondary" : "outline"}
            onClick={() => setFiltersOpen((open) => !open)}
          >
            <Filter data-icon="inline-start" />
            Filters
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" size="sm" variant="outline">
                <Columns3 data-icon="inline-start" />
                Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={() => setUi((current) => ({ ...current, collapsed: [] }))}
                >
                  Expand all
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    setUi((current) => ({
                      ...current,
                      collapsed: visibleStatuses.filter(
                        (status) => (columns[status]?.length ?? 0) === 0,
                      ),
                    }))
                  }
                >
                  Collapse empty
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    setUi((current) => ({
                      ...current,
                      collapsed: [...visibleStatuses],
                    }))
                  }
                >
                  Collapse all
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Visible stages</DropdownMenuLabel>
              {JOB_STATUSES.map((status) => (
                <DropdownMenuCheckboxItem
                  key={status}
                  checked={!ui.hidden.includes(status)}
                  onCheckedChange={() => toggleHidden(status)}
                >
                  {STATUS_LABELS[status]}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button type="button" size="sm" onClick={() => openCreate()}>
            <Plus data-icon="inline-start" />
            New card
          </Button>
        </div>
      </div>

      {filtersOpen ? (
        <div className="flex flex-col gap-2 md:flex-row">
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search company, role, location…"
            className="md:max-w-sm"
          />
          <Select value={source || "all"} onValueChange={(value) => setSource(value === "all" ? "" : value)}>
            <SelectTrigger className="md:w-44">
              <SelectValue placeholder="All sources" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">All sources</SelectItem>
                {SOURCES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Select
            value={priority || "all"}
            onValueChange={(value) => setPriority(value === "all" ? "" : value)}
          >
            <SelectTrigger className="md:w-40">
              <SelectValue placeholder="All priorities" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">All priorities</SelectItem>
                {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      ) : null}

      {visibleStatuses.length === 0 ? (
        <p className="text-sm text-muted-foreground">Turn a column back on from the Columns menu.</p>
      ) : (
        <Kanban
          value={columns}
          onValueChange={setDraft}
          getItemValue={getItemValue}
          onValueCommit={handleCommit}
          restoreOnCancel
          className="min-w-0"
        >
          {isMobile ? (
            <div className="flex flex-col gap-3">
              <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                {visibleStatuses.map((status) => (
                  <Button
                    key={status}
                    type="button"
                    size="sm"
                    variant={status === activeMobileStatus ? "default" : "outline"}
                    className="shrink-0"
                    onClick={() => setMobileStatus(status)}
                  >
                    {STATUS_LABELS[status]}
                    <span className="tabular-nums text-xs opacity-70">
                      {columns[status]?.length ?? 0}
                    </span>
                  </Button>
                ))}
              </div>
              <ReuiKanbanBoard className="flex min-h-[20rem] auto-rows-auto grid-cols-none flex-row items-stretch overflow-visible pb-2">
                <KanbanColumn
                  status={activeMobileStatus}
                  applications={columns[activeMobileStatus] ?? []}
                  fullWidth
                  onToggle={() => undefined}
                  onAdd={() => openCreate(activeMobileStatus)}
                  onEdit={openEdit}
                  onArchive={setArchiveTarget}
                />
              </ReuiKanbanBoard>
            </div>
          ) : (
          <ReuiKanbanBoard className="flex h-[calc(100svh-9rem)] min-h-[32rem] auto-rows-auto grid-cols-none flex-row items-stretch gap-3 overflow-x-auto pb-2 sm:grid-cols-none">
            {visibleStatuses.map((status) => (
              <KanbanColumn
                key={status}
                status={status}
                applications={columns[status] ?? []}
                collapsed={collapsed.has(status)}
                onToggle={() => toggleCollapsed(status)}
                onAdd={() => openCreate(status)}
                onEdit={openEdit}
                onArchive={setArchiveTarget}
              />
            ))}
          </ReuiKanbanBoard>
          )}
          <KanbanOverlay>
            {({ value, variant }) => {
              if (variant === "column") {
                const status = String(value) as JobStatus;
                return (
                  <KanbanColumn
                    status={status}
                    applications={columns[status] ?? []}
                    collapsed={collapsed.has(status)}
                    isOverlay
                    onToggle={() => undefined}
                    onAdd={() => undefined}
                    onEdit={() => undefined}
                    onArchive={() => undefined}
                  />
                );
              }
              const application = Object.values(columns)
                .flat()
                .find((item) => item.id === value);
              if (!application) return null;
              return <KanbanCard application={application} asHandle={false} isOverlay />;
            }}
          </KanbanOverlay>
        </Kanban>
      )}

      <ApplicationDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) {
            setEditing(null);
            setCreateStatus(undefined);
          }
        }}
        application={editing}
        defaultStatus={editing ? undefined : createStatus}
      />
      <ConfirmDialog
        open={!!archiveTarget}
        onOpenChange={(open) => !open && setArchiveTarget(null)}
        title="Archive application?"
        description="This role will leave the board. You can restore it from Settings."
        onConfirm={async () => {
          if (!archiveTarget) return;
          await remove.mutateAsync(archiveTarget.id);
          toast.success("Application archived");
          setArchiveTarget(null);
        }}
      />
    </div>
  );
}
