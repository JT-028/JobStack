"use client";

import type { StatsPayload } from "@/lib/types";
import { useQuery } from "@tanstack/react-query";

export function useStats(range: string, from?: string, to?: string) {
  const search = new URLSearchParams({ range });
  if (from && to) {
    search.set("from", from);
    search.set("to", to);
  }

  return useQuery({
    queryKey: ["stats", range, from, to],
    queryFn: async () => {
      const response = await fetch(`/api/stats?${search.toString()}`);
      const json = await response.json();
      if (!response.ok || json.error) {
        throw new Error(json.error?.message ?? "Failed to load stats");
      }
      return json.data as StatsPayload;
    },
    staleTime: 5 * 60_000,
  });
}
