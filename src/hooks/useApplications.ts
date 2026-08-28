"use client";

import type { Application } from "@/lib/types";
import type { JobStatus } from "@/lib/statuses";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";

type ListParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  archived?: boolean;
  sort?: string;
  order?: "asc" | "desc";
};

type ApplicationsList = {
  data: Application[];
  meta: { page: number; pageSize: number; total: number; pageCount: number };
};

async function parseJson<T>(response: Response): Promise<T> {
  const json = await response.json();
  if (!response.ok || json.error) {
    throw new Error(json.error?.message ?? "Request failed");
  }
  return json;
}

export function applicationsKey(params: ListParams = {}) {
  return ["applications", params] as const;
}

function isApplicationsList(value: unknown): value is ApplicationsList {
  return Boolean(
    value &&
      typeof value === "object" &&
      Array.isArray((value as ApplicationsList).data),
  );
}

function moveApplicationInList(
  list: Application[],
  id: string,
  status: JobStatus,
  sortOrder?: number,
): Application[] {
  const current = list.find((item) => item.id === id);
  if (!current) return list;

  const updated: Application = {
    ...current,
    status,
    sortOrder: sortOrder ?? current.sortOrder,
  };
  const without = list.filter((item) => item.id !== id);
  const peers = without.filter((item) => item.status === status);
  const index = Math.max(0, Math.min(sortOrder ?? peers.length, peers.length));

  if (peers.length === 0) {
    return [...without, updated];
  }

  if (index >= peers.length) {
    const lastPeerIndex = without.findIndex((item) => item.id === peers[peers.length - 1].id);
    const next = [...without];
    next.splice(lastPeerIndex + 1, 0, updated);
    return next;
  }

  const beforeIndex = without.findIndex((item) => item.id === peers[index].id);
  const next = [...without];
  next.splice(beforeIndex, 0, updated);
  return next;
}

function patchApplicationInCaches(
  queryClient: ReturnType<typeof useQueryClient>,
  application: Application,
) {
  for (const [key, value] of queryClient.getQueriesData({ queryKey: ["applications"] })) {
    if (!isApplicationsList(value)) continue;
    const params = (Array.isArray(key) ? key[1] : undefined) as ListParams | undefined;

    if (params?.status && params.status !== application.status) {
      const filtered = value.data.filter((item) => item.id !== application.id);
      if (filtered.length === value.data.length) continue;
      queryClient.setQueryData(key, {
        ...value,
        data: filtered,
        meta: {
          ...value.meta,
          total: Math.max(0, value.meta.total - 1),
        },
      });
      continue;
    }

    const exists = value.data.some((item) => item.id === application.id);
    if (!exists) {
      if (params?.status && params.status !== application.status) continue;
      queryClient.setQueryData(key, {
        ...value,
        data: moveApplicationInList(
          [...value.data, application],
          application.id,
          application.status,
          application.sortOrder,
        ),
        meta: {
          ...value.meta,
          total: value.meta.total + 1,
        },
      });
      continue;
    }

    queryClient.setQueryData(key, {
      ...value,
      data: moveApplicationInList(
        value.data,
        application.id,
        application.status,
        application.sortOrder,
      ),
    });
  }
}

export function useApplications(params: ListParams = {}) {
  const search = new URLSearchParams();
  if (params.page) search.set("page", String(params.page));
  if (params.pageSize) search.set("pageSize", String(params.pageSize));
  if (params.search) search.set("search", params.search);
  if (params.status) search.set("status", params.status);
  if (params.archived) search.set("archived", "1");
  if (params.sort) search.set("sort", params.sort);
  if (params.order) search.set("order", params.order);

  return useQuery({
    queryKey: applicationsKey(params),
    queryFn: async () => {
      const response = await fetch(`/api/applications?${search.toString()}`);
      return parseJson<ApplicationsList>(response);
    },
    staleTime: 5 * 60_000,
    placeholderData: keepPreviousData,
  });
}

export function useApplicationMutations() {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["applications"] });

  const create = useMutation({
    mutationFn: async (payload: unknown) => {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      return parseJson<{ data: Application }>(response);
    },
    onSuccess: (result) => {
      patchApplicationInCaches(queryClient, result.data);
      invalidate();
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });

  const update = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: unknown }) => {
      const response = await fetch(`/api/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      return parseJson<{ data: Application }>(response);
    },
    onSuccess: (result) => {
      patchApplicationInCaches(queryClient, result.data);
      invalidate();
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/applications/${id}`, { method: "DELETE" });
      return parseJson<{ data: Application }>(response);
    },
    onSuccess: (_result, id) => {
      for (const [key, value] of queryClient.getQueriesData({ queryKey: ["applications"] })) {
        if (!isApplicationsList(value)) continue;
        if (!value.data.some((item) => item.id === id)) continue;
        queryClient.setQueryData(key, {
          ...value,
          data: value.data.filter((item) => item.id !== id),
          meta: {
            ...value.meta,
            total: Math.max(0, value.meta.total - 1),
          },
        });
      }
      invalidate();
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });

  const restore = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deletedAt: null }),
      });
      return parseJson<{ data: Application }>(response);
    },
    onSuccess: invalidate,
  });

  const updateStatus = useMutation({
    mutationFn: async ({
      id,
      status,
      sortOrder,
    }: {
      id: string;
      status: string;
      sortOrder?: number;
    }) => {
      const response = await fetch(`/api/applications/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, sortOrder }),
      });
      return parseJson<{ data: Application }>(response);
    },
    onMutate: async ({ id, status, sortOrder }) => {
      await queryClient.cancelQueries({ queryKey: ["applications"] });
      const previous = queryClient.getQueriesData({ queryKey: ["applications"] });

      for (const [key, value] of previous) {
        if (!isApplicationsList(value)) continue;
        const params = (Array.isArray(key) ? key[1] : undefined) as ListParams | undefined;
        const nextStatus = status as JobStatus;

        if (params?.status && params.status !== nextStatus) {
          queryClient.setQueryData(key as QueryKey, {
            ...value,
            data: value.data.filter((item) => item.id !== id),
            meta: {
              ...value.meta,
              total: value.data.some((item) => item.id === id)
                ? Math.max(0, value.meta.total - 1)
                : value.meta.total,
            },
          });
          continue;
        }

        if (!value.data.some((item) => item.id === id)) continue;

        queryClient.setQueryData(key as QueryKey, {
          ...value,
          data: moveApplicationInList(value.data, id, nextStatus, sortOrder),
        });
      }

      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (!context?.previous) return;
      for (const [key, value] of context.previous) {
        queryClient.setQueryData(key, value);
      }
    },
    onSuccess: (result) => {
      patchApplicationInCaches(queryClient, result.data);
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });

  return { create, update, remove, restore, updateStatus, invalidate };
}
