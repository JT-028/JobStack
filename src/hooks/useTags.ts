"use client";

import type { Tag } from "@/lib/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useTags() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["tags"],
    queryFn: async () => {
      const response = await fetch("/api/tags");
      const json = await response.json();
      if (!response.ok || json.error) {
        throw new Error(json.error?.message ?? "Failed to load tags");
      }
      return json.data as Tag[];
    },
  });

  const create = useMutation({
    mutationFn: async (payload: { name: string; color?: string }) => {
      const response = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await response.json();
      if (!response.ok || json.error) {
        throw new Error(json.error?.message ?? "Failed to create tag");
      }
      return json.data as Tag;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tags"] }),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/tags/${id}`, { method: "DELETE" });
      const json = await response.json();
      if (!response.ok || json.error) {
        throw new Error(json.error?.message ?? "Failed to delete tag");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tags"] });
      queryClient.invalidateQueries({ queryKey: ["applications"] });
    },
  });

  return { ...query, create, remove };
}
