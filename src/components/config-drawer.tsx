"use client"

import { Moon, Settings, Sun, Monitor } from "lucide-react"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"
import { useTheme } from "next-themes"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const Radio = RadioGroupPrimitive.Root
const RadioItem = RadioGroupPrimitive.Item

export function ConfigDrawer() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Open theme settings"
          className="rounded-full"
        >
          <Settings aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent className="flex flex-col">
        <SheetHeader className="pb-0 text-start">
          <SheetTitle>Theme Settings</SheetTitle>
          <SheetDescription>
            Choose light, dark, or system appearance.
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-6 overflow-y-auto px-4">
          <ThemeConfig />
        </div>
      </SheetContent>
    </Sheet>
  )
}

function ThemeConfig() {
  const { theme, setTheme } = useTheme()

  return (
    <div>
      <div className="mb-2 text-sm font-semibold text-muted-foreground">
        Theme
      </div>
      <Radio
        value={theme}
        onValueChange={setTheme}
        className="grid w-full max-w-md grid-cols-3 gap-4"
        aria-label="Select theme preference"
        aria-describedby="theme-description"
      >
        {[
          { value: "system", label: "System", icon: Monitor },
          { value: "light", label: "Light", icon: Sun },
          { value: "dark", label: "Dark", icon: Moon },
        ].map((item) => (
          <RadioItem
            key={item.value}
            value={item.value}
            className={cn(
              "group outline-none transition duration-200 ease-in"
            )}
            aria-label={`Select ${item.label.toLowerCase()}`}
          >
            <div
              className={cn(
                "relative flex flex-col items-center gap-2 rounded-[6px] p-3 ring-[1px] ring-border",
                "group-data-[state=checked]:shadow-2xl group-data-[state=checked]:ring-primary",
                "group-focus-visible:ring-2"
              )}
            >
              <item.icon className="size-5" aria-hidden="true" />
              <span className="text-xs">{item.label}</span>
            </div>
          </RadioItem>
        ))}
      </Radio>
      <div id="theme-description" className="sr-only">
        Choose between system preference, light mode, or dark mode
      </div>
    </div>
  )
}
