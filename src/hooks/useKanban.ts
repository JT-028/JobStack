"use client";

import { useApplications, useApplicationMutations } from "./useApplications";

export function useKanban() {
  const query = useApplications({ pageSize: 500, sort: "sortOrder", order: "asc" });
  const mutations = useApplicationMutations();
  return { ...query, ...mutations };
}
