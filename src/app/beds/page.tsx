"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BedDouble, CheckCircle2, Hospital, Wrench } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, StatCard } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";

export default function BedsPage() {
  const { beds } = useErp();
  const [wardFilter, setWardFilter] = useState("All");

  const wardTypes = ["All", "ICU", "Private Suite", "Semi-Private", "General Ward", "NICU"];
  const filtered = wardFilter === "All" ? beds : beds.filter((b) => b.wardType === wardFilter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bed & Ward Management"
        subtitle="Real-time bed occupancy map across ICU, Private Suites, Semi-Private, General Medical, and NICU wards"
        actions={
          <Link
            href="/ipd"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0C8272]"
          >
            Allocate Bed in IPD
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Hospital Beds" value={beds.length} icon={Hospital} accent="navy" />
        <StatCard label="Available Now" value={beds.filter((b) => b.status === "Available").length} icon={CheckCircle2} accent="teal" />
        <StatCard label="Occupied" value={beds.filter((b) => b.status === "Occupied").length} icon={BedDouble} accent="amber" />
        <StatCard label="Maintenance / Reserved" value={beds.filter((b) => b.status === "Maintenance" || b.status === "Reserved").length} icon={Wrench} accent="rose" />
      </div>

      <div className="flex flex-wrap gap-2">
        {wardTypes.map((w) => (
          <button
            key={w}
            onClick={() => setWardFilter(w)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              wardFilter === w ? "bg-[#142D4E] text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {w}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((bed) => (
          <Card key={bed.id} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-[#142D4E]">{bed.bedNumber}</p>
                <p className="text-[11px] text-slate-500">
                  {bed.wardName} · {bed.floor}
                </p>
              </div>
              <StatusBadge status={bed.status} />
            </div>

            <div className="mt-3 flex items-center justify-between text-xs">
              <Badge variant="neutral">{bed.wardType}</Badge>
              <span className="font-semibold text-slate-700">{formatCurrency(bed.dailyRate)}/day</span>
            </div>

            {bed.patientName ? (
              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs">
                <p className="font-semibold text-slate-900">{bed.patientName}</p>
                <p className="text-[11px] text-slate-500">{bed.attendingDoctor}</p>
                <p className="mt-1 text-[10px] text-slate-400">Admitted {bed.admittedDate}</p>
              </div>
            ) : (
              <div className="mt-3 rounded-xl border border-dashed border-slate-200 p-3 text-center text-[11px] text-slate-400">
                {bed.status === "Available" ? "Sanitized & ready for admission" : `Status: ${bed.status}`}
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
