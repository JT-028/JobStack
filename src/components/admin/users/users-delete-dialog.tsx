"use client";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { AlertTriangle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { User } from "./schema";
import { useUsers } from "./users-provider";

type UsersDeleteDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRow: User;
};

export function UsersDeleteDialog({
  open,
  onOpenChange,
  currentRow,
}: UsersDeleteDialogProps) {
  const { refetch } = useUsers();
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleDelete() {
    if (value.trim() !== currentRow.email) return;
    setBusy(true);
    const result = await authClient.admin.removeUser({ userId: currentRow.id });
    setBusy(false);
    if (result.error) {
      toast.error(result.error.message ?? "Could not delete user");
      return;
    }
    setValue("");
    onOpenChange(false);
    toast.success("User deleted");
    await refetch();
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setValue("");
        onOpenChange(next);
      }}
      form="users-delete-form"
      disabled={value.trim() !== currentRow.email || busy}
      isLoading={busy}
      title={
        <span className="text-destructive">
          <AlertTriangle className="me-1 inline-block stroke-destructive" size={18} /> Delete
          User
        </span>
      }
      desc={
        <form
          id="users-delete-form"
          onSubmit={(event) => {
            event.preventDefault();
            void handleDelete();
          }}
          className="space-y-4"
        >
          <p className="mb-2">
            Are you sure you want to delete{" "}
            <span className="font-bold">{currentRow.email}</span>?
            <br />
            This permanently removes the account and their job data. This cannot be undone.
          </p>
          <Label className="my-2">
            Email:
            <Input
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="Enter email to confirm deletion."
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
