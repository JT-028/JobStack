"use client";

import { Main } from "@/components/layout/main";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { isAdminRole } from "@/lib/roles";
import { type NavigateFn } from "@/hooks/use-table-url-state";
import { useQuery } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import type { User } from "./schema";
import { UsersDialogs } from "./users-dialogs";
import { UsersPrimaryButtons } from "./users-primary-buttons";
import { UsersProvider } from "./users-provider";
import { UsersTable } from "./users-table";

function parseListParam(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

function mapAdminUser(raw: {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  banned?: boolean | null;
  banReason?: string | null;
  createdAt: Date | string;
}): User {
  return {
    id: raw.id,
    name: raw.name,
    email: raw.email,
    role: isAdminRole(raw.role) ? "admin" : "user",
    banned: Boolean(raw.banned),
    status: raw.banned ? "banned" : "active",
    banReason: raw.banReason ?? null,
    createdAt: new Date(raw.createdAt),
  };
}

export function UsersAdminPage({ currentUserId }: { currentUserId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = useMemo(
    () => ({
      page: Number(searchParams.get("page") ?? "1") || 1,
      pageSize: Number(searchParams.get("pageSize") ?? "10") || 10,
      email: searchParams.get("email") ?? "",
      status: parseListParam(searchParams.get("status")),
      role: parseListParam(searchParams.get("role")),
    }),
    [searchParams],
  );

  const navigate = useCallback<NavigateFn>(
    ({ search: nextSearch, replace }) => {
      const current = Object.fromEntries(searchParams.entries());
      const patch =
        typeof nextSearch === "function"
          ? nextSearch({
              page: search.page,
              pageSize: search.pageSize,
              email: search.email,
              status: search.status,
              role: search.role,
              ...current,
            })
          : nextSearch === true
            ? {}
            : nextSearch;

      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (
          value === undefined ||
          value === null ||
          value === "" ||
          (Array.isArray(value) && value.length === 0)
        ) {
          params.delete(key);
          continue;
        }
        if (Array.isArray(value)) {
          params.set(key, value.join(","));
          continue;
        }
        params.set(key, String(value));
      }

      const href = `${pathname}?${params.toString()}`;
      if (replace) router.replace(href);
      else router.push(href);
    },
    [pathname, router, search, searchParams],
  );

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin-users-all"],
    queryFn: async () => {
      const result = await authClient.admin.listUsers({
        query: {
          limit: 100,
          offset: 0,
          sortBy: "createdAt",
          sortDirection: "desc",
        },
      });
      if (result.error) {
        throw new Error(result.error.message ?? "Could not load users");
      }
      return (result.data?.users ?? []).map((user) =>
        mapAdminUser(user as Parameters<typeof mapAdminUser>[0]),
      );
    },
    staleTime: 30_000,
  });

  const users = data ?? [];

  return (
    <UsersProvider currentUserId={currentUserId} refetch={refetch}>
      <Main className="flex flex-1 flex-col gap-4 sm:gap-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">User List</h2>
            <p className="text-muted-foreground">
              Manage your users and their roles here.
            </p>
          </div>
          <UsersPrimaryButtons />
        </div>

        {error ? (
          <p className="text-sm text-destructive">
            {error instanceof Error ? error.message : "Could not load users"}
          </p>
        ) : null}

        {isLoading && !data ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : (
          <UsersTable data={users} search={search} navigate={navigate} />
        )}
      </Main>
      <UsersDialogs />
    </UsersProvider>
  );
}
