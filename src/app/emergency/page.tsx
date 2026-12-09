"use client";

import React from "react";
import { Activity, AlertTriangle, Clock, Siren } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, StatCard } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";

export default function EmergencyPage() {
  const { emergencyCases } = useErp();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Emergency & Trauma Management"
        subtitle="Real-time ER triage board, trauma bay allocation, and rapid escalation to ICU or Operation Theatre"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active ER Cases" value={emergencyCases.length} icon={Siren} accent="rose" />
        <StatCard
          label="Critical (Red Triage)"
          value={emergencyCases.filter((e) => e.triageLevel.includes("Red")).length}
          icon={AlertTriangle}
          accent="rose"
        />
        <StatCard label="Avg Door-to-Doctor" value="6.4 min" trend="-18%" icon={Clock} accent="teal" />
        <StatCard label="Available ER Bays" value="7 / 10" icon={Activity} accent="navy" />
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Case ID</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Arrival</th>
                <th className="px-4 py-3">Triage Level</th>
                <th className="px-4 py-3">Chief Complaint</th>
                <th className="px-4 py-3">Bay &amp; Physician</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {emergencyCases.map((er) => (
                <tr key={er.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5 font-mono font-semibold text-[#142D4E]">{er.id}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900">{er.patientName}</p>
                    <p className="text-[11px] text-slate-500">
                      {er.gender}, {er.age} yrs
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-slate-700">{er.arrivalTime}</td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={er.triageLevel} />
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">{er.chiefComplaint}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900">{er.bay}</p>
                    <p className="text-[11px] text-slate-500">{er.assignedDoctor}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={er.status} />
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
