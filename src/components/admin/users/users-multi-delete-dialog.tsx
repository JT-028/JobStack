"use client";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import type { Table } from "@tanstack/react-table";
import { AlertTriangle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { User } from "./schema";
import { useUsers } from "./users-provider";

const CONFIRM_WORD = "DELETE";

type Props<TData> = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  table: Table<TData>;
};

export function UsersMultiDeleteDialog<TData>({ open, onOpenChange, table }: Props<TData>) {
  const { refetch, currentUserId } = useUsers();
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const selectedUsers = selectedRows.map((row) => row.original as User);
  const deletable = selectedUsers.filter((user) => user.id !== currentUserId);

  async function handleDelete() {
    if (value.trim() !== CONFIRM_WORD) {
      toast.error(`Please type "${CONFIRM_WORD}" to confirm.`);
      return;
    }
    if (deletable.length === 0) {
      toast.error("No deletable users selected");
      return;
    }

    setBusy(true);
    const results = await Promise.all(
      deletable.map((user) => authClient.admin.removeUser({ userId: user.id })),
    );
    setBusy(false);

    const failed = results.filter((result) => result.error);
    if (failed.length > 0) {
      toast.error(`Could not delete ${failed.length} user(s)`);
      return;
    }

    setValue("");
    onOpenChange(false);
    table.resetRowSelection();
    toast.success(`Deleted ${deletable.length} user${deletable.length === 1 ? "" : "s"}`);
    await refetch();
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setValue("");
        onOpenChange(next);
      }}
      form="users-multi-delete-form"
      disabled={value.trim() !== CONFIRM_WORD || busy}
      isLoading={busy}
      title={
        <span className="text-destructive">
          <AlertTriangle className="me-1 inline-block stroke-destructive" size={18} /> Delete{" "}
          {deletable.length} {deletable.length === 1 ? "user" : "users"}
        </span>
      }
      desc={
        <form
          id="users-multi-delete-form"
          onSubmit={(event) => {
            event.preventDefault();
            void handleDelete();
          }}
          className="space-y-4"
        >
          <p className="mb-2">
            Are you sure you want to delete the selected users?
            <br />
            This action cannot be undone.
          </p>
          <Label className="my-4 flex flex-col items-start gap-1.5">
            <span>Confirm by typing &quot;{CONFIRM_WORD}&quot;:</span>
            <Input
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder={`Type "${CONFIRM_WORD}" to confirm.`}
              autoFocus
            />
          </Label>
          <Alert variant="destructive">
            <AlertTitle>Warning!</AlertTitle>
            <AlertDescription>Please be careful, this operation cannot be rolled back.</AlertDescription>
          </Alert>
        </form>
      }
      confirmText="Delete"
      destructive
    />
  );
}
