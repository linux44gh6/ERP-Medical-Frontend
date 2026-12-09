"use client";

import React, { useState } from "react";
import { AlertTriangle, Bell, CheckCheck, CheckCircle2, Info } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useErp();
  const [catFilter, setCatFilter] = useState("All");

  const filtered =
    catFilter === "All" ? notifications : notifications.filter((n) => n.category === catFilter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications & Clinical Alerts"
        subtitle="Critical laboratory flags, pharmacy stock warnings, ER escalations, and billing events"
        actions={
          <button
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <CheckCheck className="h-4 w-4 text-[#0F9D8A]" />
            Mark All Read
          </button>
        }
      />

      <div className="flex flex-wrap gap-1.5">
        {["All", "Clinical", "Diagnostic", "Pharmacy", "Billing", "System"].map((c) => (
          <button
            key={c}
            onClick={() => setCatFilter(c)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              catFilter === c ? "bg-[#142D4E] text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <Card className="divide-y divide-slate-100">
        {filtered.map((n) => (
          <div
            key={n.id}
            onClick={() => markNotificationRead(n.id)}
            className={`flex cursor-pointer items-start justify-between gap-4 p-5 transition-colors hover:bg-slate-50/70 ${
              !n.read ? "bg-[#E6F7F4]/30" : ""
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  n.severity === "critical"
                    ? "bg-rose-50 text-rose-600"
                    : n.severity === "warning"
                    ? "bg-amber-50 text-amber-600"
                    : n.severity === "success"
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-sky-50 text-sky-600"
                }`}
              >
                {n.severity === "critical" || n.severity === "warning" ? (
                  <AlertTriangle className="h-4 w-4" />
                ) : n.severity === "success" ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <Info className="h-4 w-4" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-slate-900">{n.title}</p>
                  <Badge variant="navy">{n.category}</Badge>
                  {!n.read && <span className="h-2 w-2 rounded-full bg-[#0F9D8A]" />}
                </div>
                <p className="mt-1 text-xs text-slate-600">{n.message}</p>
                <p className="mt-1.5 text-[11px] text-slate-400">{n.timestamp}</p>
              </div>
            </div>
            <Bell className="h-4 w-4 shrink-0 text-slate-300" />
          </div>
        ))}
      </Card>
    </div>
  );
}
