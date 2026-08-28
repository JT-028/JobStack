"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Cloud, Moon, Star, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { cn } from "@/lib/utils";

interface CoolThemeToggleProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Lightswind cool-theme-toggle, wired to next-themes so it stays in sync
 * with Appearance settings and the theme gear drawer.
 */
export function CoolThemeToggle({
  className,
  size = "md",
}: CoolThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const themeColor = resolvedTheme === "dark" ? "#020817" : "#fff";
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) metaThemeColor.setAttribute("content", themeColor);
  }, [mounted, resolvedTheme]);

  const theme: "light" | "dark" =
    resolvedTheme === "dark" ? "dark" : "light";

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  if (!mounted) {
    return (
      <div
        className={cn(
          "inline-flex rounded-full bg-muted",
          size === "sm" ? "h-6 w-12" : size === "md" ? "h-8 w-16" : "h-10 w-20",
          className,
        )}
        aria-hidden
      />
    );
  }

  const sizes = {
    sm: {
      button: "w-12 h-6",
      thumb: "w-4 h-4",
      icon: "w-2.5 h-2.5",
      padding: "p-1",
      translateX: 24,
      cloudSize: "w-3 h-3",
    },
    md: {
      button: "w-16 h-8",
      thumb: "w-6 h-6",
      icon: "w-4 h-4",
      padding: "p-1",
      translateX: 32,
      cloudSize: "w-5 h-5",
    },
    lg: {
      button: "w-20 h-10",
      thumb: "w-8 h-8",
      icon: "w-5 h-5",
      padding: "p-1",
      translateX: 40,
      cloudSize: "w-6 h-6",
    },
  };

  const currentSize = sizes[size];

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn(
        "relative overflow-hidden rounded-full transition-colors duration-500 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
        theme === "dark" ? "bg-slate-900" : "bg-sky-300",
        currentSize.button,
        currentSize.padding,
        className,
      )}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
    >
      <div className="absolute inset-0 z-0 overflow-hidden rounded-full">
        <motion.div
          initial={false}
          animate={{
            opacity: theme === "light" ? 1 : 0,
            y: theme === "light" ? 0 : 10,
          }}
          transition={{ duration: 0.4 }}
          className="absolute inset-0 flex items-center justify-end pr-2 text-white"
        >
          <Cloud
            className={cn("fill-white/80 text-white/80", currentSize.cloudSize)}
          />
        </motion.div>

        <motion.div
          initial={false}
          animate={{
            opacity: theme === "dark" ? 1 : 0,
            y: theme === "dark" ? 0 : -10,
          }}
          transition={{ duration: 0.4 }}
          className="absolute inset-0 flex items-center justify-start pl-2"
        >
          <div className="relative h-full w-full">
            <Star
              className={cn(
                "absolute top-1 left-2 fill-yellow-100 text-yellow-100 opacity-70",
                size === "lg" ? "h-2 w-2" : "h-1 w-1",
              )}
            />
            <Star
              className={cn(
                "absolute bottom-2 left-4 fill-yellow-100 text-yellow-100 opacity-50",
                size === "lg" ? "h-3 w-3" : "h-1.5 w-1.5",
              )}
            />
            <Star
              className={cn(
                "absolute top-3 left-6 fill-yellow-100 text-yellow-100 opacity-90",
                size === "lg" ? "h-1.5 w-1.5" : "h-1 w-1",
              )}
            />
          </div>
        </motion.div>
      </div>

      <motion.div
        layout
        transition={{
          type: "spring",
          stiffness: 500,
          damping: 30,
        }}
        className={cn(
          "relative z-10 flex items-center justify-center rounded-full shadow-md",
          theme === "dark" ? "bg-slate-800" : "bg-yellow-400",
          currentSize.thumb,
        )}
        animate={{
          x: theme === "dark" ? currentSize.translateX : 0,
        }}
      >
        <div className="relative flex h-full w-full items-center justify-center">
          <motion.div
            initial={false}
            animate={{
              rotate: theme === "dark" ? 180 : 0,
              scale: theme === "dark" ? 0 : 1,
              opacity: theme === "dark" ? 0 : 1,
            }}
            transition={{ duration: 0.4 }}
            className="absolute"
          >
            <Sun className={cn("fill-white/20 text-white", currentSize.icon)} />
          </motion.div>

          <motion.div
            initial={false}
            animate={{
              rotate: theme === "dark" ? 0 : -180,
              scale: theme === "dark" ? 1 : 0,
              opacity: theme === "dark" ? 1 : 0,
            }}
            transition={{ duration: 0.4 }}
            className="absolute flex items-center justify-center"
          >
            <Moon
              className={cn("fill-yellow-200 text-yellow-200", currentSize.icon)}
            />
          </motion.div>
        </div>
      </motion.div>
    </button>
  );
}
