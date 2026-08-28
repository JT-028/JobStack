"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { centsToDollars, toDateInputValue } from "@/lib/format";
import { JOB_STATUSES, PRIORITY_LABELS, SOURCES, STATUS_LABELS, type JobStatus } from "@/lib/statuses";
import type { Application, Tag } from "@/lib/types";
import { applicationSchema, type ApplicationInput } from "@/lib/validations";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { Controller, useForm, type Resolver } from "react-hook-form";

type Props = {
  formId?: string;
  application?: Application | null;
  defaultStatus?: JobStatus;
  tags: Tag[];
  onSubmit: (values: ApplicationInput) => Promise<void> | void;
  hideActions?: boolean;
  onCancel?: () => void;
  submitting?: boolean;
};

export function ApplicationForm({
  formId = "application-form",
  application,
  defaultStatus,
  tags,
  onSubmit,
  hideActions,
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
      status: application?.status ?? defaultStatus ?? "planning",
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
    <form
      id={formId}
      className="flex flex-col gap-5"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit({ ...values, newTags });
      })}
    >
      <FieldGroup>
        <Field data-invalid={!!form.formState.errors.company || undefined}>
          <FieldLabel htmlFor="company">Company name</FieldLabel>
          <Input id="company" aria-invalid={!!form.formState.errors.company} {...form.register("company")} />
          <FieldError>{form.formState.errors.company?.message}</FieldError>
        </Field>
        <Field data-invalid={!!form.formState.errors.role || undefined}>
          <FieldLabel htmlFor="role">Role title</FieldLabel>
          <Input id="role" aria-invalid={!!form.formState.errors.role} {...form.register("role")} />
          <FieldError>{form.formState.errors.role?.message}</FieldError>
        </Field>
        <Field data-invalid={!!form.formState.errors.jobUrl || undefined}>
          <FieldLabel htmlFor="jobUrl">Job URL</FieldLabel>
          <Input
            id="jobUrl"
            placeholder="https://"
            aria-invalid={!!form.formState.errors.jobUrl}
            {...form.register("jobUrl")}
          />
          <FieldError>{form.formState.errors.jobUrl?.message}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="location">Location</FieldLabel>
          <Input id="location" {...form.register("location")} />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field>
            <FieldLabel>Status</FieldLabel>
            <Controller
              control={form.control}
              name="status"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {JOB_STATUSES.map((status) => (
                        <SelectItem key={status} value={status}>
                          {STATUS_LABELS[status]}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="appliedAt">Applied date</FieldLabel>
            <Input id="appliedAt" type="date" {...form.register("appliedAt")} />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <Field>
            <FieldLabel htmlFor="salaryMin">Salary min</FieldLabel>
            <Input
              id="salaryMin"
              type="number"
              min={0}
              step="1000"
              {...form.register("salaryMin", {
                setValueAs: (value) =>
                  value === "" || value == null ? undefined : Number(value),
              })}
            />
          </Field>
          <Field data-invalid={!!form.formState.errors.salaryMax || undefined}>
            <FieldLabel htmlFor="salaryMax">Salary max</FieldLabel>
            <Input
              id="salaryMax"
              type="number"
              min={0}
              step="1000"
              aria-invalid={!!form.formState.errors.salaryMax}
              {...form.register("salaryMax", {
                setValueAs: (value) =>
                  value === "" || value == null ? undefined : Number(value),
              })}
            />
            <FieldError>{form.formState.errors.salaryMax?.message}</FieldError>
          </Field>
          <Field>
            <FieldLabel htmlFor="currency">Currency</FieldLabel>
            <Input id="currency" {...form.register("currency")} />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field>
            <FieldLabel>Source</FieldLabel>
            <Controller
              control={form.control}
              name="source"
              render={({ field }) => (
                <Select value={field.value || ""} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select source" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {[...SOURCES, "Custom"].map((item) => (
                        <SelectItem key={item} value={item}>
                          {item}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
          <Field>
            <FieldLabel>Priority</FieldLabel>
            <Controller
              control={form.control}
              name="priority"
              render={({ field }) => (
                <Select
                  value={String(field.value)}
                  onValueChange={(value) => field.onChange(Number(value) as 1 | 2 | 3)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {([1, 2, 3] as const).map((priority) => (
                        <SelectItem key={priority} value={String(priority)}>
                          {PRIORITY_LABELS[priority]}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
        </div>

        {source === "Custom" ? (
          <Field>
            <FieldLabel htmlFor="customSource">Custom source</FieldLabel>
            <Input id="customSource" {...form.register("customSource")} />
          </Field>
        ) : null}

        <Field>
          <FieldLabel htmlFor="tagQuery">Tags</FieldLabel>
          <Input
            id="tagQuery"
            value={tagQuery}
            onChange={(event) => setTagQuery(event.target.value)}
            placeholder="Search or create a tag"
          />
          <div className="flex flex-wrap gap-2">
            {filteredTags.map((tag) => {
              const selected = selectedTagIds.includes(tag.id);
              return (
                <Button
                  key={tag.id}
                  type="button"
                  size="sm"
                  variant={selected ? "default" : "outline"}
                  onClick={() => {
                    const next = selected
                      ? selectedTagIds.filter((id) => id !== tag.id)
                      : [...selectedTagIds, tag.id];
                    form.setValue("tagIds", next);
                  }}
                >
                  {tag.name}
                </Button>
              );
            })}
            {newTags.map((tag) => (
              <Button
                key={tag}
                type="button"
                size="sm"
                onClick={() => {
                  const next = newTags.filter((item) => item !== tag);
                  setNewTags(next);
                  form.setValue("newTags", next);
                }}
              >
                {tag} ×
              </Button>
            ))}
            {canCreateTag ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  const next = [...newTags, tagQuery.trim()];
                  setNewTags(next);
                  form.setValue("newTags", next);
                  setTagQuery("");
                }}
              >
                Create “{tagQuery.trim()}”
              </Button>
            ) : null}
          </div>
        </Field>

        <Field data-invalid={!!form.formState.errors.notes || undefined}>
          <FieldLabel htmlFor="notes">Notes</FieldLabel>
          <Textarea id="notes" maxLength={2000} {...form.register("notes")} />
          <FieldError>{form.formState.errors.notes?.message}</FieldError>
        </Field>
      </FieldGroup>

      {hideActions ? null : (
        <div className="flex justify-end gap-2">
          {onCancel ? (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          ) : null}
          <Button type="submit" disabled={submitting}>
            Save application
          </Button>
        </div>
      )}
    </form>
  );
}
