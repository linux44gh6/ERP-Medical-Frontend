"use client";

import React from "react";
import { Activity, CheckCircle2, Printer, Send } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { DiagnosticOrder } from "@/types/erp";
import { useErp } from "@/context/ErpContext";

export function DiagnosticReportModal({
  order,
  onClose,
}: {
  order: DiagnosticOrder | null;
  onClose: () => void;
}) {
  const { settings, advanceDiagnosticOrder } = useErp();

  if (!order) return null;

  return (
    <Modal
      open={Boolean(order)}
      onClose={onClose}
      title={`Diagnostic Report Preview — ${order.orderNumber}`}
      subtitle="Validated clinical laboratory report layout ready for print or PDF export"
      size="2xl"
      footer={
        <>
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
          {order.status === "Pathologist Approved" && (
            <button
              onClick={() => advanceDiagnosticOrder(order.id, "Delivered")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#142D4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0E2038]"
            >
              <Send className="h-3.5 w-3.5" />
              Deliver to Patient
            </button>
          )}
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F9D8A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C8272]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Download PDF
          </button>
        </>
      }
    >
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        {/* Letterhead */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#142D4E] pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F9D8A] text-white">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#142D4E]">{settings.hospitalName}</h2>
              <p className="text-xs font-medium text-[#0F9D8A]">Central Diagnostic &amp; Clinical Pathology Center</p>
              <p className="text-[11px] text-slate-500">
                {settings.address} · {settings.phone}
              </p>
            </div>
          </div>
          <div className="text-right text-xs">
            <Badge variant="navy">{settings.accreditation}</Badge>
            <p className="mt-2 font-mono text-xs font-bold text-slate-900">Report ID: {order.orderNumber}</p>
            <p className="text-[11px] text-slate-500">Sample Barcode: {order.sampleBarcode}</p>
          </div>
        </div>

        {/* Patient & Specimen Metadata */}
        <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-4">
          <div>
            <p className="text-[10px] font-semibold uppercase text-slate-400">Patient Name</p>
            <p className="mt-0.5 font-bold text-slate-900">{order.patientName}</p>
            <p className="text-[11px] text-slate-500">
              {order.patientId} · {order.patientGender}, {order.patientAge} yrs
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase text-slate-400">Referring Physician</p>
            <p className="mt-0.5 font-semibold text-slate-900">{order.referringDoctor}</p>
            <p className="text-[11px] text-slate-500">Priority: {order.priority}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase text-slate-400">Specimen / Collection</p>
            <p className="mt-0.5 font-semibold text-slate-900">{order.sampleType}</p>
            <p className="text-[11px] text-slate-500">{order.collectedAt || order.orderDate}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase text-slate-400">Report Status</p>
            <p className="mt-0.5 font-bold text-[#0F9D8A]">{order.status}</p>
            <p className="text-[11px] text-slate-500">Approved: {order.approvedAt || "Pending Sign-off"}</p>
          </div>
        </div>

        {/* Test Panel Header */}
        <div className="mt-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#142D4E]">
            Investigations Performed: {order.testNames.join(" + ")}
          </p>
          <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#142D4E] text-[11px] font-semibold uppercase text-white">
                <tr>
                  <th className="px-4 py-2.5">Test Parameter</th>
                  <th className="px-4 py-2.5">Observed Value</th>
                  <th className="px-4 py-2.5">Unit</th>
                  <th className="px-4 py-2.5">Reference Range</th>
                  <th className="px-4 py-2.5">Flag</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {order.results.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                      Imaging / Narrative report pending radiologist transcription.
                    </td>
                  </tr>
                ) : (
                  order.results.map((r, i) => {
                    const abnormal = r.flag !== "Normal";
                    return (
                      <tr key={i} className={abnormal ? "bg-rose-50/40" : ""}>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">{r.parameterName}</td>
                        <td
                          className={`px-4 py-2.5 font-mono text-sm font-bold ${
                            abnormal ? "text-rose-700" : "text-slate-900"
                          }`}
                        >
                          {r.observedValue || "—"}
                        </td>
                        <td className="px-4 py-2.5 text-slate-600">{r.unit}</td>
                        <td className="px-4 py-2.5 font-mono text-slate-600">{r.referenceRange}</td>
                        <td className="px-4 py-2.5">
                          <Badge
                            variant={
                              r.flag === "Normal"
                                ? "success"
                                : r.flag === "Low"
                                ? "warning"
                                : "danger"
                            }
                          >
                            {r.flag}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pathologist Interpretation */}
        {order.pathologistRemarks && (
          <div className="mt-5 rounded-xl border border-teal-200/70 bg-[#E6F7F4]/40 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#0C8272]">
              Clinical Interpretation &amp; Pathologist Remarks
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-800">{order.pathologistRemarks}</p>
          </div>
        )}

        {/* Signatures */}
        <div className="mt-8 grid grid-cols-1 gap-6 border-t border-slate-200 pt-5 sm:grid-cols-2">
          <div>
            <p className="text-[11px] text-slate-500">Verified by Lab Technologist</p>
            <p className="mt-1 text-xs font-bold text-slate-900">{order.verifiedBy || "Pending Verification"}</p>
          </div>
          <div className="sm:text-right">
            <p className="inline-flex items-center gap-1 text-[11px] text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Electronically Signed &amp; Approved
            </p>
            <p className="mt-1 text-xs font-bold text-[#142D4E]">
              {order.approvedBy || settings.labDirector}
            </p>
            <p className="text-[11px] text-slate-500">Chief Clinical Pathologist</p>
          </div>
        </div>
      </div>
    </Modal>
  );
}
