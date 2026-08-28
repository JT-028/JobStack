"use client";

import { JobStackLogo } from "@/components/brand/jobstack-logo";
import { cn } from "@/lib/utils";
import { GrainGradient } from "@paper-design/shaders-react";
import { AnimatePresence, motion } from "framer-motion";
import { useState, type ReactNode } from "react";

export function AuthGrainBackdrop({ className }: { className?: string }) {
  return (
    <GrainGradient
      speed={1}
      scale={1}
      rotation={0}
      offsetX={0}
      offsetY={0}
      softness={0.5}
      intensity={0.5}
      noise={0.25}
      shape="corners"
      frame={2854.5}
      colors={["#FFFFFF", "#FC7819", "#FC7819", "#FFFFFF"]}
      colorBack="#00000000"
      className={cn("pointer-events-none absolute inset-0 h-full w-full bg-black", className)}
    />
  );
}

export function AuthFieldBox({
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  disabled,
  id,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
  disabled?: boolean;
  id?: string;
}) {
  const [focused, setFocused] = useState(false);
  const filled = value.length > 0;
  const floatLabel = focused || filled;

  return (
    <label className="relative flex h-12 items-center rounded-[10px] border border-border bg-background px-4 transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 sm:h-14 sm:px-5">
      <span
        className={cn(
          "pointer-events-none absolute left-4 text-muted-foreground transition-all sm:left-5",
          floatLabel ? "top-1.5 text-[11px] leading-none sm:top-2" : "top-1/2 -translate-y-1/2 text-base",
        )}
      >
        {label}
      </span>
      <input
        id={id}
        type={type}
        value={value}
        disabled={disabled}
        autoComplete={autoComplete}
        autoCapitalize={type === "email" ? "none" : undefined}
        autoCorrect={type === "email" ? "off" : undefined}
        spellCheck={type === "email" ? false : undefined}
        inputMode={type === "email" ? "email" : undefined}
        aria-label={label}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "relative z-10 h-full w-full min-w-0 bg-transparent text-base text-foreground outline-none disabled:opacity-50",
          floatLabel ? "pt-4 sm:pt-5" : "pt-0",
        )}
      />
    </label>
  );
}

type AuthShellProps = {
  title: string;
  subtitle: string;
  sideTitle: ReactNode;
  sideEyebrow?: string;
  sideDescription?: string;
  brandName?: string;
  logo?: ReactNode;
  header?: ReactNode;
  children: ReactNode;
};

export function AuthShell({
  title,
  subtitle,
  sideTitle,
  sideEyebrow = "Job search, organized",
  sideDescription = "Board, table, and stats for every application you track.",
  brandName = "JobStack",
  logo = <JobStackLogo size={28} light className="drop-shadow-sm" />,
  header,
  children,
}: AuthShellProps) {
  return (
    <section className="relative min-h-svh overflow-x-hidden bg-black text-foreground antialiased lg:bg-background lg:p-3">
      <div className="mx-auto grid min-h-svh lg:min-h-[calc(100svh-1.5rem)] lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:gap-3">
        {/* Grain + marketing copy: full-bleed on mobile, right pane on desktop */}
        <div className="absolute inset-0 overflow-hidden lg:relative lg:inset-auto lg:col-start-2 lg:row-start-1 lg:rounded-xl">
          <AuthGrainBackdrop />
          <div className="relative z-10 hidden h-full flex-col justify-between p-8 text-white lg:flex lg:p-12">
            <div className="flex items-center gap-2.5">
              {logo}
              <span className="text-base font-semibold tracking-tight">{brandName}</span>
            </div>
            <AnimatePresence mode="wait">
              <motion.h2
                key={title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="max-w-[620px] text-5xl font-medium tracking-[-0.05em] lg:text-[64px] lg:leading-[0.98] xl:text-[70px]"
              >
                {sideTitle}
              </motion.h2>
            </AnimatePresence>
            <div className="inline-flex max-w-full flex-col gap-2 rounded-[10px] border border-white/25 px-5 py-4 text-base font-medium text-white/85 backdrop-blur-sm xl:mb-20 xl:px-6 xl:text-lg">
              <span className="text-white">{sideEyebrow}</span>
              <span className="text-sm font-normal text-white/70 xl:text-base">{sideDescription}</span>
            </div>
          </div>
        </div>

        {/* Form: bottom sheet on mobile, opaque card on desktop */}
        <div className="relative z-10 flex min-h-svh flex-col lg:col-start-1 lg:row-start-1 lg:min-h-0 lg:rounded-xl lg:border lg:border-border lg:bg-card">
          <div className="shrink-0 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] text-white lg:hidden">
            <div className="flex items-center gap-2.5">
              {logo}
              <span className="text-base font-semibold tracking-tight">{brandName}</span>
            </div>
            <AnimatePresence mode="wait">
              <motion.h1
                key={title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="mt-8 mb-5 max-w-[16ch] text-[2rem] font-medium leading-[1.05] tracking-[-0.05em] sm:text-[2.125rem]"
              >
                {sideTitle}
              </motion.h1>
            </AnimatePresence>
          </div>
          <div className="min-h-3 flex-1 lg:hidden" aria-hidden />

          <div className="rounded-t-[1.5rem] border border-white/10 bg-background/93 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 shadow-[0_-12px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:px-8 lg:flex lg:flex-1 lg:items-start lg:rounded-xl lg:border-0 lg:bg-transparent lg:px-14 lg:py-20 lg:shadow-none lg:backdrop-blur-none xl:px-20">
            <div className="mx-auto w-full max-w-[560px]">
              {header}

              <AnimatePresence mode="wait">
                <motion.div
                  key={title}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className={cn(header ? "mt-5 lg:mt-8" : "")}
                >
                  <h2 className="text-xl font-medium tracking-[-0.03em] lg:text-3xl lg:tracking-[-0.04em] xl:text-[42px] xl:leading-[1.05]">
                    {title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-snug text-muted-foreground sm:text-base lg:mt-3 lg:text-lg xl:text-xl">
                    {subtitle}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-5 lg:mt-10">{children}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
