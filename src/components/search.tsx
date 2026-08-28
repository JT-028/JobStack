"use client"

import { SearchIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { useSearch } from "@/context/search-provider"
import { Button } from "@/components/ui/button"

export function Search({
  className = "",
  placeholder = "Search",
  ...props
}: React.ComponentProps<"button"> & { placeholder?: string }) {
  const { setOpen } = useSearch()
  return (
    <Button
      {...props}
      variant="outline"
      className={cn(
        "group relative h-8 justify-center rounded-md bg-muted/25 text-sm font-normal text-muted-foreground shadow-none hover:bg-accent",
        "size-8 shrink-0 px-0 sm:h-8 sm:w-40 sm:justify-start sm:px-3 sm:pe-12 md:flex-none lg:w-52 xl:w-64",
        className
      )}
      aria-label={placeholder}
      aria-keyshortcuts="Meta+K Control+K"
      onClick={() => setOpen(true)}
    >
      <SearchIcon
        aria-hidden="true"
        className="size-4 sm:absolute sm:inset-s-1.5 sm:top-1/2 sm:-translate-y-1/2"
      />
      <span className="ms-4 hidden sm:inline">{placeholder}</span>
      <kbd className="pointer-events-none absolute inset-e-[0.3rem] top-[0.3rem] hidden h-5 items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 select-none group-hover:bg-accent sm:flex">
        <span className="text-xs">⌘</span>K
      </kbd>
    </Button>
  )
}
