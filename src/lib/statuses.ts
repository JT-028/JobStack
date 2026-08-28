export const JOB_STATUSES = [
  "planning",
  "applied",
  "screening",
  "interviewing",
  "offer",
  "accepted",
  "rejected",
  "withdrawn",
  "ghosted",
] as const;

export type JobStatus = (typeof JOB_STATUSES)[number];

export const ACTIVE_PIPELINE_STATUSES: JobStatus[] = [
  "planning",
  "applied",
  "screening",
  "interviewing",
  "offer",
];

export const ARCHIVE_STATUSES: JobStatus[] = [
  "accepted",
  "rejected",
  "withdrawn",
  "ghosted",
];

export const STATUS_LABELS: Record<JobStatus, string> = {
  planning: "Planning",
  applied: "Applied",
  screening: "Screening",
  interviewing: "Interviewing",
  offer: "Offer",
  accepted: "Accepted",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
  ghosted: "Ghosted",
};

export const STATUS_COLORS: Record<
  JobStatus,
  { background: string; text: string }
> = {
  planning: { background: "#e5e5e0", text: "#33332e" },
  applied: { background: "#dbeafe", text: "#1e40af" },
  screening: { background: "#fef3c7", text: "#92400e" },
  interviewing: { background: "#ede9fe", text: "#6d28d9" },
  offer: { background: "#c7f0da", text: "#103c25" },
  accepted: { background: "#103c25", text: "#ffffff" },
  rejected: { background: "#fee2e2", text: "#9e0a0a" },
  withdrawn: { background: "#f3f4f6", text: "#6b7280" },
  ghosted: { background: "#f6f6f3", text: "#91918c" },
};

export const SOURCES = [
  "LinkedIn",
  "Seek",
  "Referral",
  "Cold",
  "Other",
] as const;

export const PRIORITY_LABELS = {
  1: "High",
  2: "Medium",
  3: "Low",
} as const;

const COMPANY_PALETTE = [
  "#e60023",
  "#435ee5",
  "#103c25",
  "#92400e",
  "#6d28d9",
  "#1e40af",
  "#9e0a0a",
];

export function companyColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return COMPANY_PALETTE[hash % COMPANY_PALETTE.length];
}
