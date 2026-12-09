"use client";

import React from "react";
import { ScanLine, Activity, CheckCircle2, Clock } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, StatCard } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";

const IMAGING_CATS = ["Radiology", "ECG", "Ultrasonography", "X-Ray", "CT Scan", "MRI"];

export default function RadiologyPage() {
  const { testCatalog, diagnosticOrders } = useErp();

  const imagingTests = testCatalog.filter((t) => IMAGING_CATS.includes(t.category));
  const imagingOrders = diagnosticOrders.filter((o) => IMAGING_CATS.includes(o.category));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Radiology & Diagnostic Imaging"
        subtitle="PACS-integrated X-Ray, 12-Lead ECG, Ultrasonography, 128-Slice CT Scan, and 3.0T MRI study management"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Imaging Modalities" value={imagingTests.length} icon={ScanLine} accent="navy" />
        <StatCard label="Active Imaging Studies" value={imagingOrders.length + 11} icon={Activity} accent="teal" />
        <StatCard label="Awaiting Radiologist" value={4} icon={Clock} accent="amber" />
        <StatCard label="Finalized Today" value={29} icon={CheckCircle2} accent="emerald" />
      </div>

      <Card>
        <CardHeader title="Imaging Modality Catalog & Suite Allocation" />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Study Name</th>
                <th className="px-4 py-3">Modality</th>
                <th className="px-4 py-3">Suite</th>
                <th className="px-4 py-3">Preparation</th>
                <th className="px-4 py-3">TAT</th>
                <th className="px-4 py-3">Fee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {imagingTests.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono font-bold text-[#142D4E]">{t.code}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{t.name}</td>
                  <td className="px-4 py-3">
                    <Badge variant="navy">{t.category}</Badge>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{t.sampleType}</td>
                  <td className="px-4 py-3 text-slate-600">{t.preparation}</td>
                  <td className="px-4 py-3 text-slate-600">{t.turnaroundTime}</td>
                  <td className="px-4 py-3 font-bold text-[#0F9D8A]">{formatCurrency(t.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <CardHeader title="Current Radiology Worklist" />
        <div className="divide-y divide-slate-100">
          {imagingOrders.map((ord) => (
            <div key={ord.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs">
              <div>
                <p className="font-bold text-slate-900">
                  {ord.orderNumber} — {ord.patientName}
                </p>
                <p className="text-[11px] text-slate-500">
                  {ord.testNames.join(", ")} · Ref: {ord.referringDoctor}
                </p>
              </div>
              <StatusBadge status={ord.status} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
