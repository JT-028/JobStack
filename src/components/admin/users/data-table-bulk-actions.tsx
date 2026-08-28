"use client";

import { DataTableBulkActions as BulkActionsToolbar } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { authClient } from "@/lib/auth-client";
import type { Table } from "@tanstack/react-table";
import { Ban, Trash2, UserCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { User } from "./schema";
import { UsersMultiDeleteDialog } from "./users-multi-delete-dialog";
import { useUsers } from "./users-provider";

type Props<TData> = {
  table: Table<TData>;
};

export function DataTableBulkActions<TData>({ table }: Props<TData>) {
  const { refetch, currentUserId } = useUsers();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const selectedUsers = selectedRows.map((row) => row.original as User);

  async function handleBulkBan(ban: boolean) {
    const targets = selectedUsers.filter((user) => user.id !== currentUserId);
    if (targets.length === 0) {
      toast.error("No eligible users selected");
      return;
    }

    const results = await Promise.all(
      targets.map((user) =>
        ban
          ? authClient.admin.banUser({ userId: user.id, banReason: "Disabled by admin" })
          : authClient.admin.unbanUser({ userId: user.id }),
      ),
    );
    const failed = results.filter((result) => result.error).length;
    if (failed > 0) {
      toast.error(`Could not ${ban ? "ban" : "unban"} ${failed} user(s)`);
      return;
    }
    table.resetRowSelection();
    toast.success(`${ban ? "Banned" : "Unbanned"} ${targets.length} user${targets.length === 1 ? "" : "s"}`);
    await refetch();
  }

  return (
    <>
      <BulkActionsToolbar table={table} entityName="user">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-8"
              onClick={() => void handleBulkBan(false)}
              aria-label="Unban selected users"
            >
              <UserCheck />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Unban selected users</p>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-8"
              onClick={() => void handleBulkBan(true)}
              aria-label="Ban selected users"
            >
              <Ban />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Ban selected users</p>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="size-8"
              onClick={() => setShowDeleteConfirm(true)}
              aria-label="Delete selected users"
            >
              <Trash2 />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Delete selected users</p>
          </TooltipContent>
        </Tooltip>
      </BulkActionsToolbar>

      <UsersMultiDeleteDialog
        table={table}
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
      />
    </>
  );
}
