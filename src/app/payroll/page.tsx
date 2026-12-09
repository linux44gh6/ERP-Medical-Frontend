"use client";

import React from "react";
import { CheckCircle2, DollarSign, Wallet } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, StatCard } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";

export default function PayrollPage() {
  const { staff, pushToast } = useErp();

  const totalBase = staff.reduce((s, e) => s + e.baseSalary, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payroll Management"
        subtitle="Monthly salary disbursement, shift allowances, tax deductions, and direct deposit batch runs"
        actions={
          <button
            onClick={() =>
              pushToast({
                title: "Payroll Batch Processed",
                description: `December 2026 payroll (${formatCurrency(totalBase)}) queued for disbursement.`,
                type: "success",
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0C8272]"
          >
            <CheckCircle2 className="h-4 w-4" />
            Run Monthly Payroll
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Monthly Payroll Volume" value={formatCurrency(totalBase)} icon={Wallet} accent="navy" />
        <StatCard label="Avg Base Compensation" value={formatCurrency(totalBase / Math.max(1, staff.length))} icon={DollarSign} accent="teal" />
        <StatCard label="Payroll Cycle" value="Dec 2026" subtext="Pay date: Dec 30, 2026" icon={CheckCircle2} accent="emerald" />
      </div>

      <Card>
        <CardHeader title="December 2026 Payroll Register" />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Base Salary</th>
                <th className="px-4 py-3">Allowances</th>
                <th className="px-4 py-3">Deductions</th>
                <th className="px-4 py-3">Net Payable</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staff.map((e) => {
                const allowance = Math.round(e.baseSalary * 0.08);
                const tax = Math.round(e.baseSalary * 0.14);
                const net = e.baseSalary + allowance - tax;
                return (
                  <tr key={e.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{e.name}</p>
                      <p className="text-[11px] text-slate-500">{e.employeeCode} · {e.role}</p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{e.department}</td>
                    <td className="px-4 py-3.5 font-medium text-slate-800">{formatCurrency(e.baseSalary)}</td>
                    <td className="px-4 py-3.5 text-emerald-700">+{formatCurrency(allowance)}</td>
                    <td className="px-4 py-3.5 text-rose-600">-{formatCurrency(tax)}</td>
                    <td className="px-4 py-3.5 font-bold text-[#142D4E]">{formatCurrency(net)}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status="Approved" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
