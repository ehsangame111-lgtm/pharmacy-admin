import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "success" | "warning" | "danger" | "emerald" | "sky" | "prescription";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default: "bg-slate-800 text-slate-300 border-slate-700",
    secondary: "bg-slate-800/80 text-slate-400 border-slate-700/80",
    success: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    emerald: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    warning: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    danger: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    sky: "bg-sky-500/15 text-sky-400 border-sky-500/30",
    prescription: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition-colors",
        variants[variant] || variants.default,
        className
      )}
      {...props}
    />
  );
}
