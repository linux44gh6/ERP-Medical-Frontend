"use client";

import React from "react";
import { Check, CheckCircle2, Clock, ShieldCheck, X } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, StatCard } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";

export default function InsurancePage() {
  const { insuranceClaims, updateInsuranceClaimStatus } = useErp();

  const totalClaimed = insuranceClaims.reduce((s, c) => s + c.claimAmount, 0);
  const totalApproved = insuranceClaims.reduce((s, c) => s + c.approvedAmount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Insurance & TPA Claims Management"
        subtitle="Pre-authorization tracking, payer adjudication status, and automated claim settlement reconciliation"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Claimed" value={formatCurrency(totalClaimed)} icon={ShieldCheck} accent="navy" />
        <StatCard label="Approved & Settled" value={formatCurrency(totalApproved)} icon={CheckCircle2} accent="teal" />
        <StatCard
          label="Pending Adjudication"
          value={insuranceClaims.filter((c) => c.status === "Under Review" || c.status === "Submitted").length}
          icon={Clock}
          accent="amber"
        />
      </div>

      <Card>
        <div className="smooth-scroll overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Claim #</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Insurance Provider &amp; Policy</th>
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Claimed</th>
                <th className="px-4 py-3">Approved</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Adjudication</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {insuranceClaims.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5 font-mono font-bold text-[#142D4E]">{c.claimNo}</td>
                  <td className="px-4 py-3.5 font-semibold text-slate-900">{c.patientName}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-800">{c.provider}</p>
                    <p className="font-mono text-[11px] text-slate-500">{c.policyNumber}</p>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-slate-600">{c.invoiceNo}</td>
                  <td className="px-4 py-3.5 font-semibold text-slate-900">{formatCurrency(c.claimAmount)}</td>
                  <td className="px-4 py-3.5 font-semibold text-emerald-700">{formatCurrency(c.approvedAmount)}</td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      {(c.status === "Submitted" || c.status === "Under Review") && (
                        <>
                          <button
                            onClick={() => updateInsuranceClaimStatus(c.id, "Approved", c.claimAmount)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#0F9D8A] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0B7D6E]"
                          >
                            <Check className="h-3 w-3" />
                            Approve
                          </button>
                          <button
                            onClick={() => updateInsuranceClaimStatus(c.id, "Rejected", 0)}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-600 hover:text-white"
                          >
                            <X className="h-3 w-3" />
                            Reject
                          </button>
                        </>
                      )}
                      {c.status === "Approved" && (
                        <button
                          onClick={() => updateInsuranceClaimStatus(c.id, "Settled", c.approvedAmount)}
                          className="rounded-lg bg-[#142D4E] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0E2038]"
                        >
                          Mark Settled
                        </button>
                      )}
                      {(c.status === "Settled" || c.status === "Rejected") && (
                        <span className="text-[11px] text-slate-400">Finalized</span>
                      )}
                    </div>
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
