"use client";

import { ApplicationDialog } from "@/components/forms/ApplicationDialog";
import { ConfirmDialog } from "@/components/forms/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useApplicationMutations, useApplications } from "@/hooks/useApplications";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { daysElapsed, formatLocalDate, formatSalaryRange } from "@/lib/format";
import { JOB_STATUSES, STATUS_LABELS, type JobStatus } from "@/lib/statuses";
import type { Application } from "@/lib/types";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type VisibilityState,
} from "@tanstack/react-table";
import { Columns3, Download, MoreHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "./StatusBadge";
import { TableFilters } from "./TableFilters";

export function ApplicationsTable() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const [editing, setEditing] = useState<Application | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [archiveTarget, setArchiveTarget] = useState<Application | string[] | null>(null);
  const isMobile = useMediaQuery("(max-width: 767px)");

  const { data, isLoading, isFetching } = useApplications({
    page,
    pageSize: 25,
    search,
    status,
  });
  const { updateStatus, remove } = useApplicationMutations();
  const rows = data?.data ?? [];
  const meta = data?.meta;
  const showSkeleton = isLoading && !data;

  const columns = useMemo<ColumnDef<Application>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
          />
        ),
      },
      { accessorKey: "company", header: "Company" },
      { accessorKey: "role", header: "Role" },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Select
            value={row.original.status}
            onValueChange={(value) =>
              updateStatus.mutate({ id: row.original.id, status: value })
            }
          >
            <SelectTrigger className="min-w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {JOB_STATUSES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {STATUS_LABELS[item]}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        ),
      },
      { accessorKey: "location", header: "Location", cell: ({ row }) => row.original.location ?? "—" },
      {
        accessorKey: "appliedAt",
        header: "Applied date",
        cell: ({ row }) => formatLocalDate(row.original.appliedAt),
      },
      {
        id: "days",
        header: "Days elapsed",
        cell: ({ row }) => daysElapsed(row.original.appliedAt ?? row.original.createdAt) ?? "—",
      },
      {
        id: "salary",
        header: "Salary range",
        cell: ({ row }) =>
          formatSalaryRange(row.original.salaryMin, row.original.salaryMax, row.original.currency ?? "AUD"),
      },
      { accessorKey: "source", header: "Source", cell: ({ row }) => row.original.source ?? "—" },
      {
        id: "tags",
        header: "Tags",
        cell: ({ row }) =>
          row.original.tags.length
            ? row.original.tags.map((tag) => tag.name).join(", ")
            : "—",
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" size="icon" variant="ghost">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={() => {
                    setEditing(row.original);
                    setDialogOpen(true);
                  }}
                >
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={() => setArchiveTarget(row.original)}>
                  Archive
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [updateStatus],
  );

  const table = useReactTable({
    data: rows,
    columns,
    state: { columnVisibility, rowSelection },
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
    enableRowSelection: true,
  });

  const selectedIds = Object.keys(rowSelection).filter((id) => rowSelection[id]);

  function exportCsv() {
    const header = [
      "Company",
      "Role",
      "Status",
      "Location",
      "Applied",
      "Salary min",
      "Salary max",
      "Source",
      "Tags",
    ];
    const lines = rows.map((row) =>
      [
        row.company,
        row.role,
        row.status,
        row.location ?? "",
        row.appliedAt ?? "",
        row.salaryMin ?? "",
        row.salaryMax ?? "",
        row.source ?? "",
        row.tags.map((tag) => tag.name).join("|"),
      ]
        .map((value) => `"${String(value).replaceAll('"', '""')}"`)
        .join(","),
    );
    const blob = new Blob([[header.join(","), ...lines].join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "applications.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function bulkStatus(next: JobStatus) {
    await Promise.all(selectedIds.map((id) => updateStatus.mutateAsync({ id, status: next })));
    setRowSelection({});
  }

  async function confirmArchive() {
    if (!archiveTarget) return;
    if (Array.isArray(archiveTarget)) {
      await Promise.all(archiveTarget.map((id) => remove.mutateAsync(id)));
      setRowSelection({});
      toast.success("Applications archived");
    } else {
      await remove.mutateAsync(archiveTarget.id);
      toast.success("Application archived");
    }
    setArchiveTarget(null);
  }

  const dialogs = (
    <>
      <ApplicationDialog open={dialogOpen} onOpenChange={setDialogOpen} application={editing} />
      <ConfirmDialog
        open={!!archiveTarget}
        onOpenChange={(open) => !open && setArchiveTarget(null)}
        title={Array.isArray(archiveTarget) ? "Archive selected applications?" : "Archive application?"}
        description="Archived roles leave the active board and table. You can restore them from Settings."
        confirmLabel="Archive"
        onConfirm={confirmArchive}
      />
    </>
  );

  if (isMobile) {
    return (
      <div className="flex flex-col gap-4">
        <TableFilters
          search={search}
          status={status}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          onStatusChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
        <div className="flex flex-col gap-3">
          {rows.map((row) => (
            <Card key={row.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-medium">{row.company}</h3>
                  <p className="text-sm text-muted-foreground">{row.role}</p>
                </div>
                <StatusBadge status={row.status} />
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                {row.location ?? "No location"} · {formatLocalDate(row.appliedAt)}
              </p>
              <div className="mt-3 flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditing(row);
                    setDialogOpen(true);
                  }}
                >
                  Edit
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setArchiveTarget(row)}>
                  Archive
                </Button>
              </div>
            </Card>
          ))}
        </div>
        <Pagination page={page} pageCount={meta?.pageCount ?? 1} onPageChange={setPage} />
        {dialogs}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TableFilters
          search={search}
          status={status}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          onStatusChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
        <div className="flex flex-wrap gap-2">
          {selectedIds.length > 0 ? (
            <>
              <Select onValueChange={(value) => bulkStatus(value as JobStatus)}>
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="Bulk status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {JOB_STATUSES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {STATUS_LABELS[item]}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <Button type="button" variant="outline" onClick={() => setArchiveTarget(selectedIds)}>
                Archive selected
              </Button>
            </>
          ) : null}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline">
                <Columns3 />
                Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuGroup>
                {table.getAllLeafColumns().map((column) =>
                  column.id === "select" || column.id === "actions" ? null : (
                    <DropdownMenuItem
                      key={column.id}
                      onClick={() => column.toggleVisibility(!column.getIsVisible())}
                    >
                      {column.getIsVisible() ? "Hide" : "Show"} {column.id}
                    </DropdownMenuItem>
                  ),
                )}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button type="button" variant="outline" onClick={exportCsv}>
            <Download />
            CSV
          </Button>
          <Button
            type="button"
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            Add application
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {showSkeleton ? (
              Array.from({ length: 8 }).map((_, rowIndex) => (
                <TableRow key={`skeleton-${rowIndex}`}>
                  {columns.map((column, cellIndex) => (
                    <TableCell key={`${column.id ?? cellIndex}-${rowIndex}`}>
                      <Skeleton className="h-4 w-full max-w-40" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className={isFetching ? "opacity-80" : undefined}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="py-10 text-center text-muted-foreground">
                  No applications here
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Pagination page={page} pageCount={meta?.pageCount ?? 1} onPageChange={setPage} />
      {dialogs}
    </div>
  );
}

function Pagination({
  page,
  pageCount,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        type="button"
        variant="outline"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </Button>
      <span className="text-sm text-muted-foreground">
        Page {page} of {pageCount}
      </span>
      <Button
        type="button"
        variant="outline"
        disabled={page >= pageCount}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </Button>
    </div>
  );
}
