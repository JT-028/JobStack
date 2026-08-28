"use client";

import type { Application } from "@/lib/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

type ListParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  archived?: boolean;
  sort?: string;
  order?: "asc" | "desc";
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
      return parseJson<{
        data: Application[];
        meta: { page: number; pageSize: number; total: number; pageCount: number };
      }>(response);
    },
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
    onSuccess: invalidate,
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
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/applications/${id}`, { method: "DELETE" });
      return parseJson<{ data: Application }>(response);
    },
    onSuccess: invalidate,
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
    onSuccess: () => {
      invalidate();
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });

  return { create, update, remove, restore, updateStatus, invalidate };
}
