"use client";

import React from "react";
import { CalendarClock, CheckCircle2, Scissors } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, StatCard } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";

export default function OperationTheatrePage() {
  const { otSchedules } = useErp();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operation Theatre Management"
        subtitle="Surgical suite scheduling, lead surgeon & anesthesia rosters, and live procedure telemetry"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Scheduled Procedures" value={otSchedules.length} icon={Scissors} accent="navy" />
        <StatCard label="In Progress Now" value={otSchedules.filter((s) => s.status === "In Progress").length} icon={CalendarClock} accent="amber" />
        <StatCard label="Completed Today" value={otSchedules.filter((s) => s.status === "Completed").length} icon={CheckCircle2} accent="teal" />
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">OT Suite</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Procedure</th>
                <th className="px-4 py-3">Surgical Team</th>
                <th className="px-4 py-3">Schedule</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {otSchedules.map((ot) => (
                <tr key={ot.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5">
                    <Badge variant="navy">{ot.otRoom}</Badge>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-slate-900">
                    {ot.patientName} <span className="font-mono text-[11px] text-slate-400">({ot.patientId})</span>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-slate-800">{ot.procedure}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-800">{ot.leadSurgeon}</p>
                    <p className="text-[11px] text-slate-500">Anesth: {ot.anesthetist}</p>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">
                    {ot.date} · {ot.startTime} ({ot.duration})
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={ot.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
