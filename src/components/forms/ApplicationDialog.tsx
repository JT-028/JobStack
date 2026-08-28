"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useApplicationMutations } from "@/hooks/useApplications";
import { useTags } from "@/hooks/useTags";
import type { Application } from "@/lib/types";
import type { ApplicationInput } from "@/lib/validations";
import { ApplicationForm } from "./ApplicationForm";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  application?: Application | null;
};

export function ApplicationDialog({ open, onOpenChange, application }: Props) {
  const { data: tags = [] } = useTags();
  const { create, update } = useApplicationMutations();

  async function handleSubmit(values: ApplicationInput) {
    if (application) {
      await update.mutateAsync({ id: application.id, payload: values });
    } else {
      await create.mutateAsync(values);
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{application ? "Edit application" : "Add application"}</DialogTitle>
          <DialogDescription>
            Log a role you plan to apply for, or update an existing one.
          </DialogDescription>
        </DialogHeader>
        <ApplicationForm
          key={application?.id ?? "new"}
          application={application}
          tags={tags}
          onCancel={() => onOpenChange(false)}
          onSubmit={handleSubmit}
          submitting={create.isPending || update.isPending}
        />
      </DialogContent>
    </Dialog>
  );
}
