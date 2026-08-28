"use client";

import { PasswordInput } from "@/components/password-input";
import { SelectDropdown } from "@/components/select-dropdown";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { roles } from "./data";
import type { User } from "./schema";
import { useUsers } from "./users-provider";

const formSchema = z
  .object({
    firstName: z.string().min(1, "First Name is required."),
    lastName: z.string().min(1, "Last Name is required."),
    email: z.email({
      error: (iss) => (iss.input === "" ? "Email is required." : undefined),
    }),
    password: z.string().transform((pwd) => pwd.trim()),
    role: z.string().min(1, "Role is required."),
    confirmPassword: z.string().transform((pwd) => pwd.trim()),
    isEdit: z.boolean(),
  })
  .refine(
    (data) => {
      if (data.isEdit && !data.password) return true;
      return data.password.length > 0;
    },
    { message: "Password is required.", path: ["password"] },
  )
  .refine(
    ({ isEdit, password }) => {
      if (isEdit && !password) return true;
      return password.length >= 8;
    },
    { message: "Password must be at least 8 characters long.", path: ["password"] },
  )
  .refine(
    ({ isEdit, password, confirmPassword }) => {
      if (isEdit && !password) return true;
      return password === confirmPassword;
    },
    { message: "Passwords don't match.", path: ["confirmPassword"] },
  );

type UserForm = z.infer<typeof formSchema>;

type UsersActionDialogProps = {
  currentRow?: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function splitName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0], lastName: "-" };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

export function UsersActionDialog({
  currentRow,
  open,
  onOpenChange,
}: UsersActionDialogProps) {
  const { refetch } = useUsers();
  const isEdit = !!currentRow;
  const split = currentRow ? splitName(currentRow.name) : { firstName: "", lastName: "" };

  const form = useForm<UserForm>({
    resolver: zodResolver(formSchema),
    values: isEdit
      ? {
          firstName: split.firstName,
          lastName: split.lastName === "-" ? "" : split.lastName,
          email: currentRow.email,
          role: currentRow.role,
          password: "",
          confirmPassword: "",
          isEdit: true,
        }
      : undefined,
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      role: "user",
      password: "",
      confirmPassword: "",
      isEdit,
    },
  });

  async function onSubmit(values: UserForm) {
    const name = `${values.firstName} ${values.lastName}`.trim();
    const role = values.role === "admin" ? "admin" : "user";

    if (isEdit && currentRow) {
      const update = await authClient.admin.updateUser({
        userId: currentRow.id,
        data: { name, email: values.email },
      });
      if (update.error) {
        toast.error(update.error.message ?? "Could not update user");
        return;
      }

      if (role !== currentRow.role) {
        const roleResult = await authClient.admin.setRole({
          userId: currentRow.id,
          role,
        });
        if (roleResult.error) {
          toast.error(roleResult.error.message ?? "Could not update role");
          return;
        }
      }

      if (values.password) {
        const passwordResult = await authClient.admin.setUserPassword({
          userId: currentRow.id,
          newPassword: values.password,
        });
        if (passwordResult.error) {
          toast.error(passwordResult.error.message ?? "Could not update password");
          return;
        }
        // Server hook also revokes; call client-side as defense in depth.
        const revoke = await authClient.admin.revokeUserSessions({
          userId: currentRow.id,
        });
        if (revoke.error) {
          toast.error(
            revoke.error.message ??
              "Password updated, but existing sessions could not be revoked",
          );
          return;
        }
      }

      toast.success(
        values.password
          ? "User updated. Their other sessions were signed out."
          : "User updated",
      );
    } else {
      const create = await authClient.admin.createUser({
        email: values.email,
        password: values.password,
        name,
        role,
      });
      if (create.error) {
        toast.error(create.error.message ?? "Could not create user");
        return;
      }
      toast.success("User created");
    }

    form.reset();
    onOpenChange(false);
    await refetch();
  }

  const isPasswordTouched = !!form.formState.dirtyFields.password;

  return (
    <Dialog
      open={open}
      onOpenChange={(state) => {
        form.reset();
        onOpenChange(state);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="text-start">
          <DialogTitle>{isEdit ? "Edit User" : "Add New User"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update the user here. " : "Create a new user here. "}
            Click save when you&apos;re done.
          </DialogDescription>
        </DialogHeader>
        <div className="h-105 w-[calc(100%+0.75rem)] overflow-y-auto py-1 pe-3">
          <Form {...form}>
            <form
              id="user-form"
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4 px-0.5"
            >
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-6 items-center gap-x-4 gap-y-1 space-y-0">
                    <FormLabel className="col-span-2 text-end">First Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John" className="col-span-4" autoComplete="off" {...field} />
                    </FormControl>
                    <FormMessage className="col-span-4 col-start-3" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-6 items-center gap-x-4 gap-y-1 space-y-0">
                    <FormLabel className="col-span-2 text-end">Last Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Doe" className="col-span-4" autoComplete="off" {...field} />
                    </FormControl>
                    <FormMessage className="col-span-4 col-start-3" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-6 items-center gap-x-4 gap-y-1 space-y-0">
                    <FormLabel className="col-span-2 text-end">Email</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="john.doe@gmail.com"
                        className="col-span-4"
                        disabled={isEdit}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="col-span-4 col-start-3" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-6 items-center gap-x-4 gap-y-1 space-y-0">
                    <FormLabel className="col-span-2 text-end">Role</FormLabel>
                    <SelectDropdown
                      defaultValue={field.value}
                      onValueChange={field.onChange}
                      isControlled
                      placeholder="Select a role"
                      className="col-span-4"
                      items={roles.map(({ label, value }) => ({ label, value }))}
                    />
                    <FormMessage className="col-span-4 col-start-3" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-6 items-center gap-x-4 gap-y-1 space-y-0">
                    <FormLabel className="col-span-2 text-end">Password</FormLabel>
                    <FormControl>
                      <PasswordInput
                        placeholder="e.g., S3cur3P@ssw0rd"
                        className="col-span-4"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="col-span-4 col-start-3" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-6 items-center gap-x-4 gap-y-1 space-y-0">
                    <FormLabel className="col-span-2 text-end">Confirm Password</FormLabel>
                    <FormControl>
                      <PasswordInput
                        disabled={!isPasswordTouched}
                        placeholder="e.g., S3cur3P@ssw0rd"
                        className="col-span-4"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="col-span-4 col-start-3" />
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </div>
        <DialogFooter>
          <Button type="submit" form="user-form">
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
