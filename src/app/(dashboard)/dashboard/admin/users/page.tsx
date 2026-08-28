import { UsersAdminTable } from "@/components/admin/UsersAdminTable";
import { requireAdmin } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function AdminUsersPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard/board");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Users</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage job hunters and admins. Ban accounts that should not sign in.
        </p>
      </div>
      <UsersAdminTable currentUserId={admin.id} />
    </div>
  );
}
