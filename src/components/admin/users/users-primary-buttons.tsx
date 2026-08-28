"use client";

import { Button } from "@/components/ui/button";
import { MailPlus, UserPlus } from "lucide-react";
import { useUsers } from "./users-provider";

export function UsersPrimaryButtons() {
  const { setOpen } = useUsers();
  return (
    <div className="flex gap-2">
      <Button
        type="button"
        variant="outline"
        className="space-x-1"
        onClick={() => setOpen("invite")}
      >
        <span>Invite User</span> <MailPlus size={18} />
      </Button>
      <Button type="button" className="space-x-1" onClick={() => setOpen("add")}>
        <span>Add User</span> <UserPlus size={18} />
      </Button>
    </div>
  );
}
