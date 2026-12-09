"use client";

import React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "success" | "warning" | "danger" | "info" | "neutral" | "teal" | "navy" | "purple";

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  success: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20",
  warning: "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20",
  danger: "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20",
  info: "bg-sky-50 text-sky-700 ring-1 ring-sky-600/20",
  neutral: "bg-slate-100 text-slate-700 ring-1 ring-slate-500/20",
  teal: "bg-[#E6F7F4] text-[#0C8272] ring-1 ring-[#0F9D8A]/25",
  navy: "bg-[#EAF0F7] text-[#142D4E] ring-1 ring-[#142D4E]/20",
  purple: "bg-violet-50 text-violet-700 ring-1 ring-violet-600/20",
};

export function Badge({
  children,
  variant = "neutral",
  className,
  dot = false,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        VARIANT_STYLES[variant],
        className
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />}
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  let variant: BadgeVariant = "neutral";

  if (
    [
      "active",
      "available",
      "paid",
      "completed",
      "approved",
      "settled",
      "normal",
      "on duty",
      "operational",
      "delivered",
      "pathologist approved",
      "stabilized",
      "improving",
      "stable",
    ].includes(s)
  ) {
    variant = "success";
  } else if (
    [
      "confirmed",
      "checked in",
      "scheduled",
      "technician verified",
      "sample collected",
      "in consultation",
      "in progress",
      "in lab processing",
      "results entered",
      "routine",
      "under review",
      "submitted",
      "observation",
    ].includes(s)
  ) {
    variant = "info";
  } else if (
    [
      "pending",
      "partial",
      "waiting",
      "reserved",
      "maintenance",
      "on leave",
      "urgent",
      "urgent (orange)",
      "moderate (yellow)",
      "low",
      "insurance pending",
      "postponed",
      "triage",
      "ordered",
      "admitted",
      "occupied",
    ].includes(s)
  ) {
    variant = "warning";
  } else if (
    [
      "critical",
      "critical (red)",
      "cancelled",
      "no show",
      "unpaid",
      "rejected",
      "high",
      "stat",
      "in surgery",
      "in treatment",
      "admitted to icu",
    ].includes(s)
  ) {
    variant = "danger";
  } else if (["discharged", "refunded", "off duty", "inactive"].includes(s)) {
    variant = "neutral";
  }

  return (
    <Badge variant={variant} dot>
      {status}
    </Badge>
  );
}
