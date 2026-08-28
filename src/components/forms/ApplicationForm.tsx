"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { centsToDollars, toDateInputValue } from "@/lib/format";
import { JOB_STATUSES, PRIORITY_LABELS, SOURCES, STATUS_LABELS } from "@/lib/statuses";
import type { Application, Tag } from "@/lib/types";
import { applicationSchema, type ApplicationInput } from "@/lib/validations";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { Controller, useForm, type Resolver } from "react-hook-form";

type Props = {
  application?: Application | null;
  tags: Tag[];
  onSubmit: (values: ApplicationInput) => Promise<void> | void;
  onCancel: () => void;
  submitting?: boolean;
};

export function ApplicationForm({
  application,
  tags,
  onSubmit,
  onCancel,
  submitting,
}: Props) {
  const [tagQuery, setTagQuery] = useState("");
  const [newTags, setNewTags] = useState<string[]>([]);

  const form = useForm<ApplicationInput>({
    resolver: zodResolver(applicationSchema) as Resolver<ApplicationInput>,
    defaultValues: {
      company: application?.company ?? "",
      role: application?.role ?? "",
      jobUrl: application?.jobUrl ?? "",
      location: application?.location ?? "",
      status: application?.status ?? "planning",
      appliedAt: toDateInputValue(application?.appliedAt),
      salaryMin: centsToDollars(application?.salaryMin) ?? undefined,
      salaryMax: centsToDollars(application?.salaryMax) ?? undefined,
      currency: application?.currency ?? "AUD",
      source: application?.source && SOURCES.includes(application.source as (typeof SOURCES)[number])
        ? application.source
        : application?.source
          ? "Custom"
          : "",
      customSource:
        application?.source && !SOURCES.includes(application.source as (typeof SOURCES)[number])
          ? application.source
          : "",
      priority: (application?.priority as 1 | 2 | 3) ?? 2,
      tagIds: application?.tags.map((tag) => tag.id) ?? [],
      newTags: [],
      notes: application?.notes ?? "",
    },
  });

  const source = form.watch("source");
  const selectedTagIds = form.watch("tagIds") ?? [];

  const filteredTags = useMemo(() => {
    const q = tagQuery.trim().toLowerCase();
    if (!q) return tags;
    return tags.filter((tag) => tag.name.toLowerCase().includes(q));
  }, [tagQuery, tags]);

  const canCreateTag =
    tagQuery.trim() &&
    !tags.some((tag) => tag.name.toLowerCase() === tagQuery.trim().toLowerCase()) &&
    !newTags.some((tag) => tag.toLowerCase() === tagQuery.trim().toLowerCase());

  return (
    <div className="space-y-4" role="form">
      <Field label="Company name" error={form.formState.errors.company?.message}>
        <Input aria-invalid={!!form.formState.errors.company} {...form.register("company")} />
      </Field>
      <Field label="Role title" error={form.formState.errors.role?.message}>
        <Input aria-invalid={!!form.formState.errors.role} {...form.register("role")} />
      </Field>
      <Field label="Job URL" error={form.formState.errors.jobUrl?.message}>
        <Input
          placeholder="https://"
          aria-invalid={!!form.formState.errors.jobUrl}
          {...form.register("jobUrl")}
        />
      </Field>
      <Field label="Location">
        <Input {...form.register("location")} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Status">
          <Controller
            control={form.control}
            name="status"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {JOB_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {STATUS_LABELS[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        <Field label="Applied date">
          <Input type="date" {...form.register("appliedAt")} />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Salary min">
          <Input
            type="number"
            min={0}
            step="1000"
            {...form.register("salaryMin", {
              setValueAs: (value) =>
                value === "" || value == null ? undefined : Number(value),
            })}
          />
        </Field>
        <Field label="Salary max" error={form.formState.errors.salaryMax?.message}>
          <Input
            type="number"
            min={0}
            step="1000"
            aria-invalid={!!form.formState.errors.salaryMax}
            {...form.register("salaryMax", {
              setValueAs: (value) =>
                value === "" || value == null ? undefined : Number(value),
            })}
          />
        </Field>
        <Field label="Currency">
          <Input {...form.register("currency")} />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Source">
          <Controller
            control={form.control}
            name="source"
            render={({ field }) => (
              <Select value={field.value || ""} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  {[...SOURCES, "Custom"].map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        <Field label="Priority">
          <Controller
            control={form.control}
            name="priority"
            render={({ field }) => (
              <Select
                value={String(field.value)}
                onValueChange={(value) => field.onChange(Number(value) as 1 | 2 | 3)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {([1, 2, 3] as const).map((priority) => (
                    <SelectItem key={priority} value={String(priority)}>
                      {PRIORITY_LABELS[priority]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
      </div>

      {source === "Custom" ? (
        <Field label="Custom source">
          <Input {...form.register("customSource")} />
        </Field>
      ) : null}

      <Field label="Tags">
        <Input
          value={tagQuery}
          onChange={(event) => setTagQuery(event.target.value)}
          placeholder="Search or create a tag"
        />
        <div className="mt-2 flex flex-wrap gap-2">
          {filteredTags.map((tag) => {
            const selected = selectedTagIds.includes(tag.id);
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => {
                  const next = selected
                    ? selectedTagIds.filter((id) => id !== tag.id)
                    : [...selectedTagIds, tag.id];
                  form.setValue("tagIds", next);
                }}
                className={cn(
                  "min-h-11 rounded-full px-3 text-sm",
                  selected ? "bg-ink text-white" : "bg-surface-card text-body",
                )}
              >
                {tag.name}
              </button>
            );
          })}
          {newTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => {
                const next = newTags.filter((item) => item !== tag);
                setNewTags(next);
                form.setValue("newTags", next);
              }}
              className="min-h-11 rounded-full bg-primary px-3 text-sm text-white"
            >
              {tag} ×
            </button>
          ))}
          {canCreateTag ? (
            <button
              type="button"
              className="min-h-11 rounded-full border border-dashed border-hairline px-3 text-sm text-ash"
              onClick={() => {
                const next = [...newTags, tagQuery.trim()];
                setNewTags(next);
                form.setValue("newTags", next);
                setTagQuery("");
              }}
            >
              Create “{tagQuery.trim()}”
            </button>
          ) : null}
        </div>
      </Field>

      <Field label="Notes" error={form.formState.errors.notes?.message}>
        <Textarea maxLength={2000} {...form.register("notes")} />
      </Field>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="button"
          disabled={submitting}
          onClick={form.handleSubmit(async (values) => {
            await onSubmit({ ...values, newTags });
          })}
        >
          Save application
        </Button>
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-sm text-primary">{error}</p> : null}
    </div>
  );
}
