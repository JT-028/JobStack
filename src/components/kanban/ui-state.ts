import { JOB_STATUSES, type JobStatus } from "@/lib/statuses";
import { DEFAULT_EXPANDED } from "./status-meta";

export const KANBAN_UI_KEY = "job-logs.kanban.ui";

export type KanbanUiState = {
  order: JobStatus[];
  hidden: JobStatus[];
  collapsed: JobStatus[];
};

function isStatus(value: unknown): value is JobStatus {
  return typeof value === "string" && (JOB_STATUSES as readonly string[]).includes(value);
}

function uniqueStatuses(values: JobStatus[]) {
  const seen = new Set<JobStatus>();
  const next: JobStatus[] = [];
  for (const status of values) {
    if (seen.has(status)) continue;
    seen.add(status);
    next.push(status);
  }
  return next;
}

export function defaultKanbanUi(): KanbanUiState {
  return {
    order: [...JOB_STATUSES],
    hidden: [],
    collapsed: JOB_STATUSES.filter((status) => !DEFAULT_EXPANDED.includes(status)),
  };
}

export function normalizeKanbanUi(raw: Partial<KanbanUiState> | null | undefined): KanbanUiState {
  const fallback = defaultKanbanUi();
  const order = uniqueStatuses([
    ...(Array.isArray(raw?.order) ? raw.order.filter(isStatus) : []),
    ...fallback.order,
  ]);
  const hidden = uniqueStatuses((raw?.hidden ?? []).filter(isStatus)).filter((status) =>
    order.includes(status),
  );
  const collapsed = uniqueStatuses((raw?.collapsed ?? fallback.collapsed).filter(isStatus));
  return { order, hidden, collapsed };
}

export function readKanbanUi(): KanbanUiState {
  if (typeof window === "undefined") return defaultKanbanUi();
  try {
    const stored = window.localStorage.getItem(KANBAN_UI_KEY);
    if (!stored) return defaultKanbanUi();
    return normalizeKanbanUi(JSON.parse(stored) as Partial<KanbanUiState>);
  } catch {
    return defaultKanbanUi();
  }
}

export function writeKanbanUi(state: KanbanUiState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KANBAN_UI_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event("job-logs-kanban-ui"));
}

export function subscribeKanbanUi(onChange: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", onChange);
  window.addEventListener("job-logs-kanban-ui", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("job-logs-kanban-ui", onChange);
  };
}

export function getKanbanUiSnapshot() {
  return window.localStorage.getItem(KANBAN_UI_KEY) ?? "";
}

export function getKanbanUiServerSnapshot() {
  return "";
}
