"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export function AddCardButton({ onClick }: { onClick: () => void }) {
  return (
    <Button type="button" variant="outline" className="w-full" onClick={onClick}>
      <Plus />
      Add application
    </Button>
  );
}
