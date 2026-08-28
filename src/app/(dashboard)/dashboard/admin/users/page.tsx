import { UsersAdminPage } from "@/components/admin/users";
import { requireAdmin } from "@/lib/session";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export default async function AdminUsersPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard/board");

  return (
    <Suspense fallback={<div className="p-4 text-sm text-muted-foreground">Loading users…</div>}>
      <UsersAdminPage currentUserId={admin.id} />
    </Suspense>
  );
}
