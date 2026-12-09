"use client";

import React from "react";
import { useErp } from "@/context/ErpContext";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function ToastContainer() {
  const { toasts, dismissToast } = useErp();

  if (toasts.length === 0) return null;

  return (
    <div className="no-print fixed bottom-5 right-5 z-[60] flex max-w-sm flex-col gap-2.5">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "flex items-start gap-3 rounded-xl border bg-white p-3.5 shadow-lg",
            t.type === "success" && "border-emerald-200",
            t.type === "info" && "border-sky-200",
            t.type === "warning" && "border-amber-200",
            t.type === "error" && "border-rose-200"
          )}
        >
          {t.type === "success" && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />}
          {t.type === "info" && <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />}
          {(t.type === "warning" || t.type === "error") && (
            <AlertCircle
              className={cn(
                "mt-0.5 h-4 w-4 shrink-0",
                t.type === "warning" ? "text-amber-600" : "text-rose-600"
              )}
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-900">{t.title}</p>
            {t.description && <p className="mt-0.5 text-xs text-slate-500">{t.description}</p>}
          </div>
          <button
            onClick={() => dismissToast(t.id)}
            className="text-slate-400 hover:text-slate-700"
            aria-label="Dismiss"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
