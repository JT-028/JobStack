import type { JobStatus } from "./statuses";

export type Tag = {
  id: string;
  name: string;
  color: string;
};

export type Application = {
  id: string;
  userId: string;
  company: string;
  role: string;
  jobUrl: string | null;
  location: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  currency: string | null;
  status: JobStatus;
  appliedAt: string | null;
  responseAt: string | null;
  notes: string | null;
  source: string | null;
  priority: number | null;
  isFavorite: boolean | null;
  sortOrder: number;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  tags: Tag[];
};

export type Paginated<T> = {
  data: T;
  error: null;
  meta: {
    page: number;
    pageSize: number;
    total: number;
    pageCount: number;
  };
};

export type StatsPayload = {
  totals: {
    total: number;
    active: number;
    responseRate: number;
    offerRate: number;
    totalDelta: number;
    activeDelta: number;
    responseRateDelta: number;
    offerRateDelta: number;
  };
  byStatus: { status: JobStatus; count: number }[];
  overTime: { week: string; count: number }[];
  bySource: { source: string; count: number }[];
  responseTime: { bucket: string; count: number }[];
};
