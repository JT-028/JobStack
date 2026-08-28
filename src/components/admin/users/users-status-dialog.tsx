"use client";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { authClient } from "@/lib/auth-client";
import { Ban, UserCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { User } from "./schema";
import { useUsers } from "./users-provider";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRow: User;
  mode: "ban" | "unban";
};

export function UsersStatusDialog({ open, onOpenChange, currentRow, mode }: Props) {
  const { refetch } = useUsers();
  const [busy, setBusy] = useState(false);
  const isBan = mode === "ban";

  async function handleConfirm() {
    setBusy(true);
    const result = isBan
      ? await authClient.admin.banUser({
          userId: currentRow.id,
          banReason: "Disabled by admin",
        })
      : await authClient.admin.unbanUser({ userId: currentRow.id });
    setBusy(false);
    if (result.error) {
      toast.error(result.error.message ?? `Could not ${mode} user`);
      return;
    }
    onOpenChange(false);
    toast.success(isBan ? "User banned" : "User unbanned");
    await refetch();
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      handleConfirm={() => {
        void handleConfirm();
      }}
      isLoading={busy}
      disabled={busy}
      destructive={isBan}
      title={
        <span className={isBan ? "text-destructive" : undefined}>
          {isBan ? (
            <Ban className="me-1 inline-block" size={18} />
          ) : (
            <UserCheck className="me-1 inline-block" size={18} />
          )}
          {isBan ? "Ban User" : "Unban User"}
        </span>
      }
      desc={
        isBan
          ? `${currentRow.email} will not be able to sign in until an admin unbans the account.`
          : `${currentRow.email} will be able to sign in again.`
      }
      confirmText={isBan ? "Ban user" : "Unban user"}
    />
  );
}
