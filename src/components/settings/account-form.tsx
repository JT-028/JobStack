"use client";

import { useRef, useState, useTransition } from "react";
import {
  Camera,
  Check,
  Loader2,
  Lock,
  ShieldCheck,
  Trash2,
  User,
} from "lucide-react";

import { AvatarCropDialog } from "@/components/settings/avatar-crop-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { blobToDataUrl } from "@/lib/utils/crop-image";
import { getDisplayNameInitials, normalizeAvatarUrl } from "@/lib/utils";

export type AccountUser = {
  id: string;
  email: string;
  name: string;
  image: string | null;
  role?: string | null;
};

/** Max length for data-URL stored in user.image (~300KB binary after base64). */
const MAX_AVATAR_DATA_URL_CHARS = 400_000;

function roleBadge(role?: string | null) {
  if (role === "admin") {
    return (
      <Badge className="gap-1 bg-primary/10 text-primary">
        <ShieldCheck className="h-3 w-3" />
        Admin
      </Badge>
    );
  }
  return <Badge variant="secondary">User</Badge>;
}

export function AccountForm({ user }: { user: AccountUser }) {
  const { refetch: refetchSession } = authClient.useSession();

  const [name, setName] = useState(user.name ?? "");
  const [namePending, startNameTransition] = useTransition();
  const [nameError, setNameError] = useState<string | null>(null);
  const [nameSuccess, setNameSuccess] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordPending, startPasswordTransition] = useTransition();
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  const [avatarPending, startAvatarTransition] = useTransition();
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState(() => normalizeAvatarUrl(user.image));
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [cropOpen, setCropOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);

  const initials = getDisplayNameInitials(name || user.email);

  async function syncSession() {
    // Refresh the client session atom so AppShell/nav avatars update immediately.
    // Avoid router.refresh() — re-serializing a data-URL avatar through RSC is slow.
    await refetchSession?.();
  }

  function handleNameSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNameError(null);
    setNameSuccess(false);
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError("Name cannot be empty");
      return;
    }
    if (trimmed.length > 100) {
      setNameError("Name is too long");
      return;
    }
    startNameTransition(async () => {
      const res = await authClient.updateUser({ name: trimmed });
      if (res.error) {
        setNameError(res.error.message ?? "Could not update name");
        return;
      }
      setNameSuccess(true);
      await syncSession();
      setTimeout(() => setNameSuccess(false), 3000);
    });
  }

  function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters");
      return;
    }
    startPasswordTransition(async () => {
      const res = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });
      if (res.error) {
        setPasswordError(res.error.message ?? "Could not update password");
        return;
      }
      setPasswordSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setPasswordSuccess(false), 3000);
    });
  }

  function handleAvatarFilePick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const maxSize = 8 * 1024 * 1024;
    if (file.size > maxSize) {
      setAvatarError("File too large. Choose an image under 8MB.");
      return;
    }
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) {
      setAvatarError("Invalid file type. Allowed: JPEG, PNG, WebP, GIF");
      return;
    }

    setAvatarError(null);
    const url = URL.createObjectURL(file);
    setCropImageSrc((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    window.setTimeout(() => setCropOpen(true), 100);
  }

  function closeCropDialog() {
    setCropOpen(false);
    setCropImageSrc((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }

  function handleCroppedAvatar(file: File) {
    setAvatarError(null);
    startAvatarTransition(async () => {
      try {
        const dataUrl = await blobToDataUrl(file);
        if (dataUrl.length > MAX_AVATAR_DATA_URL_CHARS) {
          setAvatarError(
            "Cropped image is too large to save. Try a simpler photo or zoom in more.",
          );
          return;
        }
        // Show the new photo in the form immediately, then persist.
        setAvatarUrl(dataUrl);
        const res = await authClient.updateUser({ image: dataUrl });
        if (res.error) {
          setAvatarUrl(normalizeAvatarUrl(user.image));
          setAvatarError(res.error.message ?? "Could not save photo");
          return;
        }
        closeCropDialog();
        // Don't block the UI on session refetch — updateUser already signals
        // the session atom, and AppShell reads live session data.
        void syncSession();
      } catch (err) {
        setAvatarUrl(normalizeAvatarUrl(user.image));
        setAvatarError(err instanceof Error ? err.message : "Could not save photo");
      }
    });
  }

  function handleRemoveAvatar() {
    setAvatarError(null);
    const previous = avatarUrl;
    setAvatarUrl(null);
    startAvatarTransition(async () => {
      // Better Auth clears with empty string; UI layers normalize "" → null
      // so AvatarImage never receives src="".
      const res = await authClient.updateUser({ image: "" });
      if (res.error) {
        setAvatarUrl(previous);
        setAvatarError(res.error.message ?? "Could not remove photo");
        return;
      }
      void syncSession();
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Camera className="h-4 w-4" />
            Profile picture
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt="Avatar"
                className="h-16 w-16 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-lg font-semibold text-primary-foreground">
                {initials || "U"}
              </div>
            )}
            <div className="space-y-2">
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={avatarPending}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {avatarPending ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Camera className="h-3 w-3" />
                  )}
                  Upload
                </Button>
                {avatarUrl && (
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={avatarPending}
                    onClick={handleRemoveAvatar}
                  >
                    <Trash2 className="h-3 w-3" />
                    Remove
                  </Button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={handleAvatarFilePick}
              />
              <p className="text-[10px] text-muted-foreground">
                JPEG, PNG, WebP, or GIF. Crop and zoom before saving.
              </p>
            </div>
          </div>
          {avatarError && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
              {avatarError}
            </p>
          )}
        </CardContent>
      </Card>

      <AvatarCropDialog
        open={cropOpen}
        imageSrc={cropImageSrc}
        pending={avatarPending}
        onOpenChange={(open) => {
          if (!open) closeCropDialog();
          else setCropOpen(true);
        }}
        onConfirm={handleCroppedAvatar}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <User className="h-4 w-4" />
            Display name
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleNameSubmit} className="space-y-3">
            <div className="flex items-center gap-2">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your display name"
                className="h-10"
              />
              <Button type="submit" size="sm" disabled={namePending}>
                {namePending ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  "Save"
                )}
              </Button>
            </div>
            {nameError && <p className="text-xs text-destructive">{nameError}</p>}
            {nameSuccess && (
              <p className="flex items-center gap-1 text-xs text-emerald-600">
                <Check className="h-3 w-3" />
                Name updated
              </p>
            )}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Account details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2">
            <span className="text-muted-foreground">Email</span>
            <span className="font-medium">{user.email}</span>
          </div>
          <div className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2">
            <span className="text-muted-foreground">Role</span>
            {roleBadge(user.role)}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Lock className="h-4 w-4" />
            Change password
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordSubmit} className="space-y-3">
            <p className="text-xs text-muted-foreground">
              For accounts that sign in with email and password. Google-only
              accounts manage passwords with Google.
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="current-password" className="text-xs">
                Current password
              </Label>
              <Input
                id="current-password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="h-10"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-password" className="text-xs">
                New password
              </Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="h-10"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirm-password" className="text-xs">
                Confirm new password
              </Label>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="h-10"
              />
            </div>
            {passwordError && (
              <p className="text-xs text-destructive">{passwordError}</p>
            )}
            {passwordSuccess && (
              <p className="flex items-center gap-1 text-xs text-emerald-600">
                <Check className="h-3 w-3" />
                Password updated
              </p>
            )}
            <Button type="submit" size="sm" disabled={passwordPending}>
              {passwordPending ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                "Update password"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
