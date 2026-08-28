import type { JobStatus } from "@/lib/statuses";
import {
  Check,
  Circle,
  CircleCheck,
  CircleDot,
  CircleX,
  Clock,
  Ghost,
  MessagesSquare,
  Pause,
  type LucideIcon,
} from "lucide-react";

export const STATUS_ICON: Record<JobStatus, LucideIcon> = {
  planning: Circle,
  applied: CircleDot,
  screening: Clock,
  interviewing: MessagesSquare,
  offer: CircleCheck,
  accepted: Check,
  rejected: CircleX,
  withdrawn: Pause,
  ghosted: Ghost,
};

export const STATUS_ICON_CLASS: Record<JobStatus, string> = {
  planning: "text-muted-foreground",
  applied: "text-sky-500",
  screening: "text-amber-500",
  interviewing: "text-violet-500",
  offer: "text-emerald-500",
  accepted: "text-emerald-500",
  rejected: "text-red-500",
  withdrawn: "text-muted-foreground",
  ghosted: "text-zinc-400",
};

export const DEFAULT_EXPANDED: JobStatus[] = ["planning", "applied"];
