"use client";

import { ApplicationForm } from "@/components/forms/ApplicationForm";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useApplicationMutations } from "@/hooks/useApplications";
import { useTags } from "@/hooks/useTags";
import type { JobStatus } from "@/lib/statuses";
import type { Application } from "@/lib/types";
import type { ApplicationInput } from "@/lib/validations";
import { toast } from "sonner";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  application?: Application | null;
  defaultStatus?: JobStatus;
};

export function ApplicationDialog({ open, onOpenChange, application, defaultStatus }: Props) {
  const { data: tags = [] } = useTags();
  const { create, update } = useApplicationMutations();
  const submitting = create.isPending || update.isPending;
  const formId = "application-form";

  async function handleSubmit(values: ApplicationInput) {
    if (application) {
      await update.mutateAsync({ id: application.id, payload: values });
      toast.success("Application updated");
    } else {
      await create.mutateAsync(values);
      toast.success("Application added");
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" showCloseButton>
        <DialogHeader>
          <DialogTitle>{application ? "Edit application" : "Add application"}</DialogTitle>
          <DialogDescription>
            Log a role you plan to apply for, or update an existing one.
          </DialogDescription>
        </DialogHeader>
        <div className="-mx-4 max-h-[70vh] overflow-y-auto px-4 pb-2 no-scrollbar">
          <ApplicationForm
            key={application?.id ?? defaultStatus ?? "new"}
            formId={formId}
            application={application}
            defaultStatus={defaultStatus}
            tags={tags}
            hideActions
            onSubmit={handleSubmit}
            submitting={submitting}
          />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button type="submit" form={formId} disabled={submitting}>
            Save application
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
