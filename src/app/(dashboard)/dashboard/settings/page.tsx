"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
  const [color, setColor] = useState("#1e293b");

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Settings</h2>
        <p className="mt-1 text-sm text-muted-foreground">Profile, tags, and recently archived applications.</p>
      </div>

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Signed in account</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm font-medium">{session?.user.name}</p>
          <p className="text-sm text-muted-foreground">{session?.user.email}</p>
        </CardContent>
      </Card>

      <section className="max-w-xl flex flex-col gap-4">
        <h2 className="text-lg font-medium">Tags</h2>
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
        <div className="flex flex-col gap-2">
          {tags.map((tag) => (
            <div
              key={tag.id}
              className="flex items-center justify-between rounded-lg border px-4 py-2"
            >
              <span className="flex items-center gap-2 text-sm">
                <span className="size-3 rounded-full" style={{ backgroundColor: tag.color }} />
                {tag.name}
              </span>
              <Button type="button" variant="ghost" size="sm" onClick={() => remove.mutate(tag.id)}>
                Delete
              </Button>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">Recently archived</h2>
        <div className="flex flex-col gap-2">
          {(archived?.data ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing archived yet.</p>
          ) : (
            archived?.data.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3"
              >
                <div>
                  <p className="font-medium">{item.company}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.role} · archived {formatLocalDate(item.deletedAt)}
                  </p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => restore.mutate(item.id)}>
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
