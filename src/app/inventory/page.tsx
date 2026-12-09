"use client";

import React from "react";
import { AlertTriangle, Boxes, CheckCircle2, Truck } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, StatCard } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";

const HOSPITAL_SUPPLIES = [
  { id: "SUP-01", item: "Sterile Nitrile Exam Gloves (Box/100)", category: "Consumables", stock: 340, reorder: 100, vendor: "Medline Corp", unitCost: 12.5, status: "Available" },
  { id: "SUP-02", item: "EDTA Vacuum Blood Collection Tubes", category: "Lab Supplies", stock: 85, reorder: 120, vendor: "BD Diagnostics", unitCost: 18.0, status: "Pending" },
  { id: "SUP-03", item: "Multiparameter ICU Patient Monitor", category: "Medical Equipment", stock: 18, reorder: 5, vendor: "Philips Health", unitCost: 4200, status: "Operational" },
  { id: "SUP-04", item: "Surgical Suture Kit (Vicryl 3-0)", category: "OT Supplies", stock: 42, reorder: 60, vendor: "Ethicon Medical", unitCost: 34.0, status: "Pending" },
  { id: "SUP-05", item: "IV Cannula 20G Safety Catheter", category: "Consumables", stock: 610, reorder: 200, vendor: "B. Braun", unitCost: 1.85, status: "Available" },
];

export default function InventoryPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory & Procurement"
        subtitle="Hospital consumables, diagnostic reagents, surgical kits, biomedical assets, and vendor purchase orders"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Tracked Supply SKUs" value={HOSPITAL_SUPPLIES.length + 240} icon={Boxes} accent="navy" />
        <StatCard label="Low-Stock Reorders" value={2} icon={AlertTriangle} accent="rose" />
        <StatCard label="Active Purchase Orders" value={7} icon={Truck} accent="sky" />
        <StatCard label="Biomedical Uptime" value="99.4%" icon={CheckCircle2} accent="teal" />
      </div>

      <Card>
        <CardHeader title="Central Supply & Biomedical Asset Ledger" />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Item Description</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Stock / Reorder</th>
                <th className="px-4 py-3">Vendor</th>
                <th className="px-4 py-3">Unit Cost</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {HOSPITAL_SUPPLIES.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5 font-mono font-bold text-[#142D4E]">{s.id}</td>
                  <td className="px-4 py-3.5 font-semibold text-slate-900">{s.item}</td>
                  <td className="px-4 py-3.5">
                    <Badge variant="navy">{s.category}</Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={s.stock <= s.reorder ? "font-bold text-rose-600" : "font-semibold text-slate-800"}>
                      {s.stock}
                    </span>
                    <span className="text-slate-400"> / min {s.reorder}</span>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">{s.vendor}</td>
                  <td className="px-4 py-3.5 font-semibold text-slate-800">{formatCurrency(s.unitCost)}</td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={s.status} />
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
