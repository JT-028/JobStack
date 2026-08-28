"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/table/StatusBadge";
import { useApplications } from "@/hooks/useApplications";
import { getDisplayNameInitials } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export function RecentApplications() {
  const { data, isLoading } = useApplications({
    page: 1,
    pageSize: 5,
    sort: "updatedAt",
    order: "desc",
  });

  const applications = data?.data ?? [];

  if (isLoading && applications.length === 0) {
    return (
      <div className="space-y-6">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex items-center gap-4">
            <Skeleton className="size-9 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-40" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No applications yet. Add a role to see recent activity here.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      {applications.map((application) => (
        <div key={application.id} className="flex items-center gap-4">
          <Avatar className="h-9 w-9">
            <AvatarFallback>
              {getDisplayNameInitials(application.company)}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-1 flex-wrap items-center justify-between gap-2">
            <div className="space-y-1">
              <p className="text-sm leading-none font-medium">{application.company}</p>
              <p className="text-sm text-muted-foreground">{application.role}</p>
            </div>
            <StatusBadge status={application.status} />
          </div>
        </div>
      ))}
    </div>
  );
}
