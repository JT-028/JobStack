"use client";

import { ConfirmDialog } from "@/components/forms/ConfirmDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { authClient } from "@/lib/auth-client";
import { formatLocalDate } from "@/lib/format";
import { ROLE_LABELS, ROLES, isAdminRole, type AppRole } from "@/lib/roles";
import { useQuery } from "@tanstack/react-query";
import { Ban, MoreHorizontal, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  banned?: boolean | null;
  banReason?: string | null;
  createdAt: Date | string;
};

type PendingAction = {
  type: "ban" | "unban" | "delete";
  user: AdminUser;
};

const PAGE_SIZE = 20;

export function UsersAdminTable({ currentUserId }: { currentUserId: string }) {
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingAction | null>(null);

  const { data, isLoading, isFetching, refetch, error } = useQuery({
    queryKey: ["admin-users", offset, query],
    queryFn: async () => {
      const result = await authClient.admin.listUsers({
        query: {
          limit: PAGE_SIZE,
          offset,
          sortBy: "createdAt",
          sortDirection: "desc",
          ...(query
            ? {
                searchValue: query,
                searchField: "email",
                searchOperator: "contains" as const,
              }
            : {}),
        },
      });

      if (result.error) {
        throw new Error(result.error.message ?? "Could not load users");
      }

      return {
        users: (result.data?.users ?? []) as AdminUser[],
        total: result.data?.total ?? 0,
      };
    },
    staleTime: 30_000,
  });

  const users = data?.users ?? [];
  const total = data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.floor(offset / PAGE_SIZE) + 1;
  const showSkeleton = isLoading && !data;

  const dialogCopy = useMemo(() => {
    if (!pending) {
      return {
        title: "",
        description: "",
        confirmLabel: "Confirm",
        icon: Ban,
      };
    }

    const label = pending.user.name || pending.user.email;

    if (pending.type === "ban") {
      return {
        title: `Ban ${label}?`,
        description: `${pending.user.email} will not be able to sign in until an admin unbans the account.`,
        confirmLabel: "Ban user",
        icon: Ban,
      };
    }

    if (pending.type === "unban") {
      return {
        title: `Unban ${label}?`,
        description: `${pending.user.email} will be able to sign in again.`,
        confirmLabel: "Unban user",
        icon: Ban,
      };
    }

    return {
      title: `Delete ${label}?`,
      description: `This permanently deletes ${pending.user.email} and all of their job applications, tags, and activity. This cannot be undone.`,
      confirmLabel: "Delete user",
      icon: Trash2,
    };
  }, [pending]);

  async function setRole(userId: string, role: AppRole) {
    setBusyId(userId);
    const result = await authClient.admin.setRole({ userId, role });
    setBusyId(null);
    if (result.error) {
      toast.error(result.error.message ?? "Could not update role");
      return;
    }
    toast.success(role === "admin" ? "Promoted to admin" : "Set as job hunter");
    await refetch();
  }

  async function banUser(userId: string) {
    setBusyId(userId);
    const result = await authClient.admin.banUser({
      userId,
      banReason: "Disabled by admin",
    });
    setBusyId(null);
    if (result.error) {
      toast.error(result.error.message ?? "Could not ban user");
      return;
    }
    toast.success("User banned");
    await refetch();
  }

  async function unbanUser(userId: string) {
    setBusyId(userId);
    const result = await authClient.admin.unbanUser({ userId });
    setBusyId(null);
    if (result.error) {
      toast.error(result.error.message ?? "Could not unban user");
      return;
    }
    toast.success("User unbanned");
    await refetch();
  }

  async function deleteUser(userId: string) {
    setBusyId(userId);
    const result = await authClient.admin.removeUser({ userId });
    setBusyId(null);
    if (result.error) {
      toast.error(result.error.message ?? "Could not delete user");
      return;
    }
    toast.success("User deleted");
    await refetch();
  }

  async function confirmPendingAction() {
    if (!pending) return;
    const { type, user } = pending;
    setPending(null);

    if (type === "ban") {
      await banUser(user.id);
      return;
    }
    if (type === "unban") {
      await unbanUser(user.id);
      return;
    }
    await deleteUser(user.id);
  }

  return (
    <div className="flex flex-col gap-4">
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          setOffset(0);
          setQuery(search.trim());
        }}
      >
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by email…"
            className="pl-8"
          />
        </div>
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      {error ? (
        <p className="text-sm text-destructive">
          {error instanceof Error ? error.message : "Could not load users"}
        </p>
      ) : null}

      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {showSkeleton ? (
              Array.from({ length: 6 }).map((_, index) => (
                <TableRow key={index}>
                  {Array.from({ length: 6 }).map((__, cell) => (
                    <TableCell key={cell}>
                      <Skeleton className="h-4 w-full max-w-32" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  No users found
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => {
                const admin = isAdminRole(user.role);
                const self = user.id === currentUserId;
                const busy = busyId === user.id;
                return (
                  <TableRow key={user.id} className={isFetching ? "opacity-80" : undefined}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge variant={admin ? "default" : "secondary"}>
                        {admin ? ROLE_LABELS.admin : ROLE_LABELS.user}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {user.banned ? (
                        <Badge variant="destructive">Banned</Badge>
                      ) : (
                        <Badge variant="outline">Active</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatLocalDate(user.createdAt)}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            disabled={busy}
                          >
                            <MoreHorizontal />
                            <span className="sr-only">Actions</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {!admin ? (
                            <DropdownMenuItem
                              disabled={busy}
                              onClick={() => void setRole(user.id, ROLES.admin)}
                            >
                              Make admin
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem
                              disabled={busy || self}
                              onClick={() => void setRole(user.id, ROLES.user)}
                            >
                              Make job hunter
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          {user.banned ? (
                            <DropdownMenuItem
                              disabled={busy || self}
                              onClick={() => setPending({ type: "unban", user })}
                            >
                              Unban user
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem
                              variant="destructive"
                              disabled={busy || self}
                              onClick={() => setPending({ type: "ban", user })}
                            >
                              Ban user
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            variant="destructive"
                            disabled={busy || self}
                            onClick={() => setPending({ type: "delete", user })}
                          >
                            Delete user
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {total} user{total === 1 ? "" : "s"}
        </p>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={offset === 0 || isLoading}
            onClick={() => setOffset((value) => Math.max(0, value - PAGE_SIZE))}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            {page} / {pageCount}
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={offset + PAGE_SIZE >= total || isLoading}
            onClick={() => setOffset((value) => value + PAGE_SIZE)}
          >
            Next
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
        title={dialogCopy.title}
        description={dialogCopy.description}
        confirmLabel={dialogCopy.confirmLabel}
        icon={dialogCopy.icon}
        onConfirm={confirmPendingAction}
      />
    </div>
  );
}
