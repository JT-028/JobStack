"use client";

import { UsersActionDialog } from "./users-action-dialog";
import { UsersDeleteDialog } from "./users-delete-dialog";
import { UsersInviteDialog } from "./users-invite-dialog";
import { useUsers } from "./users-provider";
import { UsersStatusDialog } from "./users-status-dialog";

export function UsersDialogs() {
  const { open, setOpen, currentRow, setCurrentRow } = useUsers();

  return (
    <>
      <UsersActionDialog
        key="user-add"
        open={open === "add"}
        onOpenChange={() => setOpen("add")}
      />

      <UsersInviteDialog
        key="user-invite"
        open={open === "invite"}
        onOpenChange={() => setOpen("invite")}
      />

      {currentRow ? (
        <>
          <UsersActionDialog
            key={`user-edit-${currentRow.id}`}
            open={open === "edit"}
            onOpenChange={() => {
              setOpen("edit");
              setTimeout(() => setCurrentRow(null), 500);
            }}
            currentRow={currentRow}
          />
          <UsersDeleteDialog
            key={`user-delete-${currentRow.id}`}
            open={open === "delete"}
            onOpenChange={() => {
              setOpen("delete");
              setTimeout(() => setCurrentRow(null), 500);
            }}
            currentRow={currentRow}
          />
          <UsersStatusDialog
            key={`user-ban-${currentRow.id}`}
            open={open === "ban"}
            onOpenChange={() => {
              setOpen("ban");
              setTimeout(() => setCurrentRow(null), 500);
            }}
            currentRow={currentRow}
            mode="ban"
          />
          <UsersStatusDialog
            key={`user-unban-${currentRow.id}`}
            open={open === "unban"}
            onOpenChange={() => {
              setOpen("unban");
              setTimeout(() => setCurrentRow(null), 500);
            }}
            currentRow={currentRow}
            mode="unban"
          />
        </>
      ) : null}
    </>
  );
}
