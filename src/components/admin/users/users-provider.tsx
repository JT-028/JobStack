"use client";

import useDialogState from "@/hooks/use-dialog-state";
import React, { useState } from "react";
import type { User } from "./schema";

type UsersDialogType = "invite" | "add" | "edit" | "delete" | "ban" | "unban";

type UsersContextType = {
  open: UsersDialogType | null;
  setOpen: (value: UsersDialogType | null) => void;
  currentRow: User | null;
  setCurrentRow: React.Dispatch<React.SetStateAction<User | null>>;
  currentUserId: string;
  refetch: () => Promise<unknown>;
};

const UsersContext = React.createContext<UsersContextType | null>(null);

export function UsersProvider({
  children,
  currentUserId,
  refetch,
}: {
  children: React.ReactNode;
  currentUserId: string;
  refetch: () => Promise<unknown>;
}) {
  const [open, setOpen] = useDialogState<UsersDialogType>(null);
  const [currentRow, setCurrentRow] = useState<User | null>(null);

  return (
    <UsersContext.Provider
      value={{ open, setOpen, currentRow, setCurrentRow, currentUserId, refetch }}
    >
      {children}
    </UsersContext.Provider>
  );
}

export function useUsers() {
  const ctx = React.useContext(UsersContext);
  if (!ctx) {
    throw new Error("useUsers must be used within UsersProvider");
  }
  return ctx;
}
