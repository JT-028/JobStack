"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApplicationMutations, useApplications } from "@/hooks/useApplications";
import { useTags } from "@/hooks/useTags";
import { authClient } from "@/lib/auth-client";
import { formatLocalDate } from "@/lib/format";
import { useState } from "react";

export default function SettingsPage() {
  const { data: session } = authClient.useSession();
  const { data: tags = [], create, remove } = useTags();
  const { data: archived } = useApplications({ archived: true, pageSize: 50 });
  const { restore } = useApplicationMutations();
  const [name, setName] = useState("");
  const [color, setColor] = useState("#e60023");

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-semibold text-ink">Settings</h1>
        <p className="body-sm mt-1 text-ash">Profile, tags, and recently archived applications.</p>
      </div>

      <section className="max-w-xl rounded-2xl bg-surface-card p-6">
        <h2 className="heading-md">Profile</h2>
        <p className="mt-3 text-sm text-ink">{session?.user.name}</p>
        <p className="body-sm text-ash">{session?.user.email}</p>
      </section>

      <section className="max-w-xl space-y-4">
        <h2 className="heading-md">Tags</h2>
        <div className="flex flex-wrap gap-2">
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="New tag"
            className="max-w-48"
          />
          <Input
            type="color"
            value={color}
            onChange={(event) => setColor(event.target.value)}
            className="w-16 p-1"
          />
          <Button
            type="button"
            onClick={async () => {
              if (!name.trim()) return;
              await create.mutateAsync({ name: name.trim(), color });
              setName("");
            }}
          >
            Add tag
          </Button>
        </div>
        <div className="space-y-2">
          {tags.map((tag) => (
            <div
              key={tag.id}
              className="flex items-center justify-between rounded-2xl bg-surface-card px-4 py-2"
            >
              <span className="flex items-center gap-2 text-sm">
                <span className="size-3 rounded-full" style={{ backgroundColor: tag.color }} />
                {tag.name}
              </span>
              <Button type="button" variant="ghost" onClick={() => remove.mutate(tag.id)}>
                Delete
              </Button>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="heading-md">Recently archived</h2>
        <div className="space-y-2">
          {(archived?.data ?? []).length === 0 ? (
            <p className="body-sm text-ash">Nothing archived yet.</p>
          ) : (
            archived?.data.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface-card px-4 py-3"
              >
                <div>
                  <p className="font-medium text-ink">{item.company}</p>
                  <p className="body-sm text-ash">
                    {item.role} · archived {formatLocalDate(item.deletedAt)}
                  </p>
                </div>
                <Button type="button" variant="outline" onClick={() => restore.mutate(item.id)}>
                  Restore
                </Button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
