"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTags } from "@/hooks/useTags";

export function TagsSection() {
  const { data: tags = [], create, remove } = useTags();
  const [name, setName] = useState("");
  const [color, setColor] = useState("#1e293b");

  return (
    <div className="flex flex-col gap-4">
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
        {tags.length === 0 ? (
          <p className="text-sm text-muted-foreground">No tags yet.</p>
        ) : (
          tags.map((tag) => (
            <div
              key={tag.id}
              className="flex items-center justify-between rounded-lg border px-4 py-2"
            >
              <span className="flex items-center gap-2 text-sm">
                <span
                  className="size-3 rounded-full"
                  style={{
                    backgroundColor: /^#[0-9a-fA-F]{6}$/.test(tag.color)
                      ? tag.color
                      : "#e60023",
                  }}
                />
                {tag.name}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => remove.mutate(tag.id)}
              >
                Delete
              </Button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
