import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function GuestAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (session?.user) {
    redirect("/dashboard/board");
  }

  return children;
}
