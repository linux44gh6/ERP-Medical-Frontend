"use client";

import React from "react";
import { Activity, CheckCircle2, Globe, Mail, MapPin, Phone, Printer, Send } from "lucide-react";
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
  const { settings, patients, advanceDiagnosticOrder } = useErp();

  if (!order) return null;

  const patientRecord = patients.find((p) => p.id === order.patientId);

  const handlePrintReport = () => {
    document.body.classList.add("printing-report");
    window.print();
    setTimeout(() => {
      document.body.classList.remove("printing-report");
    }, 300);
  };

  return (
    <Modal
      open={Boolean(order)}
      onClose={onClose}
      title={`Diagnostic Report Print Preview — ${order.orderNumber}`}
      subtitle="A4 professional clinical laboratory report format — Letterhead · Patient Details · Test Report"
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
            onClick={handlePrintReport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F9D8A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B7D6E]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save as PDF (A4)
          </button>
        </>
      }
    >
      {/* A4 Paper Sheet */}
      <div className="printable-report-sheet mx-auto max-w-[794px] rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-9">
        {/* ============================================================ */}
        {/* 1. TOP OF PAPER: DIAGNOSTIC CENTER NAME & ADDRESS LETTERHEAD */}
        {/* ============================================================ */}
        <header className="border-b-2 border-[#142D4E] pb-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0F9D8A] text-white">
                <Activity className="h-7 w-7" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight text-[#142D4E] uppercase">
                  {settings.hospitalName}
                </h1>
                <p className="text-xs font-bold tracking-wide text-[#0B7D6E] uppercase">
                  Central Diagnostic &amp; Clinical Pathology Center
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-[#0F9D8A]" />
                    {settings.address}
                  </span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3 w-3 text-[#0F9D8A]" />
                    {settings.phone}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3 w-3 text-[#0F9D8A]" />
                    {settings.email}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Globe className="h-3 w-3 text-[#0F9D8A]" />
                    www.medcore.health
                  </span>
                </div>
              </div>
            </div>

            <div className="text-right">
              <span className="inline-block rounded-md border border-[#142D4E]/20 bg-[#EAF0F7] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#142D4E]">
                {settings.accreditation}
              </span>
              <p className="mt-1.5 text-[10px] font-semibold text-slate-500">
                ISO 15189:2022 Certified Lab
              </p>
              <p className="font-mono text-[11px] font-bold text-[#0B7D6E]">
                24/7 Report Verification Portal
              </p>
            </div>
          </div>
          <div className="mt-3 h-1 w-full rounded-full bg-gradient-to-r from-[#142D4E] via-[#0F9D8A] to-[#E6F7F4]" />
        </header>

        {/* ============================================================ */}
        {/* 2. MIDDLE SECTION: PATIENT & SPECIMEN DETAILS BOX            */}
        {/* ============================================================ */}
        <section className="mt-5 rounded-lg border border-slate-300 bg-slate-50/70 p-4">
          <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
            {/* Left: Patient Information */}
            <div className="space-y-1.5 border-slate-200 sm:border-r sm:pr-4">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#0B7D6E]">
                Patient Details
              </p>
              <div className="grid grid-cols-[110px_1fr] gap-y-1">
                <span className="font-medium text-slate-500">Patient Name</span>
                <span className="font-bold text-slate-900">: {order.patientName}</span>

                <span className="font-medium text-slate-500">Patient ID</span>
                <span className="font-mono font-semibold text-[#142D4E]">: {order.patientId}</span>

                <span className="font-medium text-slate-500">Age / Gender</span>
                <span className="font-semibold text-slate-800">
                  : {order.patientAge} Years / {order.patientGender}
                  {patientRecord ? ` · Blood ${patientRecord.bloodGroup}` : ""}
                </span>

                <span className="font-medium text-slate-500">Contact</span>
                <span className="text-slate-700">: {patientRecord?.phone || "On File"}</span>

                <span className="font-medium text-slate-500">Referred By</span>
                <span className="font-semibold text-slate-800">: {order.referringDoctor}</span>
              </div>
            </div>

            {/* Right: Specimen & Report Information */}
            <div className="space-y-1.5 sm:pl-1">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#0B7D6E]">
                Specimen &amp; Report Info
              </p>
              <div className="grid grid-cols-[115px_1fr] gap-y-1">
                <span className="font-medium text-slate-500">Lab / Report ID</span>
                <span className="font-mono font-bold text-[#142D4E]">: {order.orderNumber}</span>

                <span className="font-medium text-slate-500">Sample Barcode</span>
                <span className="font-mono font-semibold text-slate-800">: {order.sampleBarcode}</span>

                <span className="font-medium text-slate-500">Specimen Type</span>
                <span className="text-slate-800">: {order.sampleType}</span>

                <span className="font-medium text-slate-500">Collected On</span>
                <span className="text-slate-700">: {order.collectedAt || order.orderDate}</span>

                <span className="font-medium text-slate-500">Report Status</span>
                <span className="font-bold text-[#0B7D6E]">
                  : {order.status} {order.approvedAt ? `(${order.approvedAt})` : ""}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 3. BOTTOM SECTION: DIAGNOSTIC REPORT RESULTS & SIGNATURES    */}
        {/* ============================================================ */}
        <section className="mt-5">
          {/* Department Title Strip */}
          <div className="rounded-t-lg bg-[#142D4E] px-4 py-2 text-center">
            <h2 className="text-xs font-bold uppercase tracking-widest text-white">
              Department of {order.category} — Laboratory Investigation Report
            </h2>
          </div>

          <div className="border-x border-b border-slate-200 bg-slate-50/50 px-4 py-2 text-xs">
            <span className="font-semibold text-slate-500">Investigation(s): </span>
            <span className="font-bold text-[#142D4E]">{order.testNames.join("  •  ")}</span>
          </div>

          {/* Results Table */}
          <div className="overflow-x-auto border-x border-b border-slate-300">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-300 bg-slate-100 text-[11px] font-bold uppercase text-[#142D4E]">
                <tr>
                  <th className="px-4 py-2.5">Test Parameter</th>
                  <th className="px-4 py-2.5">Observed Value</th>
                  <th className="px-4 py-2.5">Unit</th>
                  <th className="px-4 py-2.5">Biological Reference Range</th>
                  <th className="px-4 py-2.5 text-center">Flag</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {order.results.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      Imaging / Narrative report pending consultant radiologist transcription.
                    </td>
                  </tr>
                ) : (
                  order.results.map((r, i) => {
                    const abnormal = r.flag !== "Normal";
                    return (
                      <tr key={i} className={abnormal ? "bg-rose-50/50" : "bg-white"}>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">{r.parameterName}</td>
                        <td
                          className={`px-4 py-2.5 font-mono text-sm font-bold ${
                            abnormal ? "text-rose-700" : "text-slate-900"
                          }`}
                        >
                          {r.observedValue || "—"}
                        </td>
                        <td className="px-4 py-2.5 text-slate-600">{r.unit}</td>
                        <td className="px-4 py-2.5 font-mono text-slate-700">{r.referenceRange}</td>
                        <td className="px-4 py-2.5 text-center">
                          <Badge
                            variant={
                              r.flag === "Normal"
                                ? "success"
                                : r.flag === "Low"
                                ? "warning"
                                : "danger"
                            }
                          >
                            {r.flag.toUpperCase()}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Clinical Interpretation / Remarks */}
          {order.pathologistRemarks && (
            <div className="mt-4 rounded-lg border border-teal-200 bg-[#E6F7F4]/45 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#0B7D6E]">
                Clinical Interpretation &amp; Pathologist Notes
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-800">{order.pathologistRemarks}</p>
            </div>
          )}

          {/* End of Report Marker */}
          <div className="mt-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            <div className="h-px flex-1 bg-slate-200" />
            <span>End of Report</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {/* Signatures */}
          <div className="mt-7 grid grid-cols-2 gap-8 pt-2">
            <div>
              <div className="h-8 border-b border-dashed border-slate-300" />
              <p className="mt-1.5 text-xs font-bold text-slate-900">
                {order.verifiedBy || "Lab Technologist"}
              </p>
              <p className="text-[11px] text-slate-500">Checked &amp; Verified By (MLT)</p>
            </div>

            <div className="text-right">
              <div className="flex h-8 items-end justify-end border-b border-dashed border-slate-300 pb-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Digitally Signed
                </span>
              </div>
              <p className="mt-1.5 text-xs font-bold text-[#142D4E]">
                {order.approvedBy || settings.labDirector}
              </p>
              <p className="text-[11px] text-slate-500">Consultant Pathologist &amp; Lab Director</p>
            </div>
          </div>

          {/* Paper Footer */}
          <footer className="mt-6 border-t border-slate-200 pt-2.5 text-center text-[10px] text-slate-400">
            This is a computer-generated clinical report from {settings.hospitalName}. Please correlate
            laboratory findings clinically with your attending physician.
          </footer>
        </section>
      </div>
    </Modal>
  );
}
