"use client";

import React, { useEffect, useState } from "react";
import {
  Barcode,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  FlaskConical,
  Save,
  ShieldCheck,
  TestTube2,
} from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { DiagnosticReportModal } from "@/components/diagnostics/DiagnosticReportModal";
import { DiagnosticOrder, DiagnosticResultItem } from "@/types/erp";

function computeFlag(observed: string, range: string): DiagnosticResultItem["flag"] {
  const num = parseFloat(observed);
  if (isNaN(num)) return "Normal";
  if (range.includes("-")) {
    const [loStr, hiStr] = range.split("-").map((s) => parseFloat(s.replace(/[^\d.]/g, "")));
    if (!isNaN(loStr) && num < loStr) return "Low";
    if (!isNaN(hiStr) && num > hiStr) return num > hiStr * 1.5 ? "Critical" : "High";
  } else if (range.startsWith("<")) {
    const hi = parseFloat(range.replace(/[^\d.]/g, ""));
    if (!isNaN(hi) && num >= hi) return "High";
  } else if (range.startsWith(">")) {
    const lo = parseFloat(range.replace(/[^\d.]/g, ""));
    if (!isNaN(lo) && num <= lo) return "Low";
  }
  return "Normal";
}

export default function LaboratoryPage() {
  const { diagnosticOrders, advanceDiagnosticOrder, saveDiagnosticResults, currentUser } = useErp();

  const [tab, setTab] = useState<"collection" | "workbench" | "approval">("workbench");
  const [selectedOrderId, setSelectedOrderId] = useState<string>(diagnosticOrders[2]?.id || diagnosticOrders[0]?.id || "");
  const [draftResults, setDraftResults] = useState<DiagnosticResultItem[]>([]);
  const [remarks, setRemarks] = useState<string>("");
  const [previewOrder, setPreviewOrder] = useState<DiagnosticOrder | null>(null);

  const selectedOrder = diagnosticOrders.find((o) => o.id === selectedOrderId) || diagnosticOrders[0];

  useEffect(() => {
    if (selectedOrder) {
      setDraftResults(selectedOrder.results.map((r) => ({ ...r })));
      setRemarks(selectedOrder.pathologistRemarks || "");
    }
  }, [selectedOrderId, diagnosticOrders]);

  const handleValueChange = (idx: number, val: string) => {
    setDraftResults((prev) =>
      prev.map((row, i) =>
        i === idx
          ? {
              ...row,
              observedValue: val,
              flag: computeFlag(val, row.referenceRange),
            }
          : row
      )
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Laboratory Management & Result Workbench"
        subtitle="Sample collection & barcode tracking, structured laboratory result entry with automatic abnormal flagging, and pathologist approval"
      />

      {/* Sub-module Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "collection", label: "Sample Collection & Tracking", icon: TestTube2 },
          { id: "workbench", label: "Lab Result Entry & Verification", icon: FlaskConical },
          { id: "approval", label: "Pathologist Report Approval", icon: ShieldCheck },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
              tab === t.id
                ? "bg-[#142D4E] text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: SAMPLE COLLECTION & TRACKING */}
      {tab === "collection" && (
        <Card>
          <CardHeader
            title="Phlebotomy & Specimen Tracking Queue"
            subtitle="Scan sample barcodes, confirm specimen collection, and dispatch to analyzers"
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Sample Barcode</th>
                  <th className="px-4 py-3">Patient &amp; Order</th>
                  <th className="px-4 py-3">Specimen Container</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Collection Timestamp</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {diagnosticOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-[#142D4E]">
                        <Barcode className="h-3.5 w-3.5 text-[#0F9D8A]" />
                        {ord.sampleBarcode}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{ord.patientName}</p>
                      <p className="text-[11px] text-slate-500">
                        {ord.orderNumber} · {ord.testNames.join(", ")}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{ord.sampleType}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={ord.priority} />
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{ord.collectedAt || "Not yet collected"}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={ord.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      {ord.status === "Ordered" ? (
                        <button
                          onClick={() =>
                            advanceDiagnosticOrder(ord.id, "Sample Collected", {
                              collectedBy: currentUser.name,
                              collectedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                            })
                          }
                          className="rounded-lg bg-[#0F9D8A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0C8272]"
                        >
                          Mark Collected
                        </button>
                      ) : ord.status === "Sample Collected" ? (
                        <button
                          onClick={() => advanceDiagnosticOrder(ord.id, "In Lab Processing")}
                          className="rounded-lg bg-[#142D4E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0E2038]"
                        >
                          Receive in Lab
                        </button>
                      ) : (
                        <span className="text-[11px] font-medium text-emerald-700">Tracked in Lab</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 2: LABORATORY RESULT ENTRY WORKBENCH */}
      {tab === "workbench" && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Order Queue */}
          <Card className="h-fit">
            <CardHeader title="Laboratory Worklist" subtitle="Select a specimen to enter or verify values" />
            <div className="divide-y divide-slate-100">
              {diagnosticOrders.map((ord) => (
                <button
                  key={ord.id}
                  onClick={() => setSelectedOrderId(ord.id)}
                  className={`flex w-full items-start justify-between gap-2 px-4 py-3.5 text-left transition-colors ${
                    selectedOrder?.id === ord.id ? "bg-[#E6F7F4]/75" : "hover:bg-slate-50"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold text-[#142D4E]">{ord.orderNumber}</p>
                    <p className="mt-0.5 text-xs font-semibold text-slate-900">{ord.patientName}</p>
                    <p className="truncate text-[11px] text-slate-500">{ord.testNames.join(", ")}</p>
                  </div>
                  <StatusBadge status={ord.status} />
                </button>
              ))}
            </div>
          </Card>

          {/* Structured Result Entry Panel */}
          {selectedOrder && (
            <Card className="xl:col-span-2">
              <CardHeader
                title={`Result Entry — ${selectedOrder.patientName} (${selectedOrder.orderNumber})`}
                subtitle={`${selectedOrder.testNames.join(" + ")} · Barcode: ${selectedOrder.sampleBarcode}`}
                action={<StatusBadge status={selectedOrder.status} />}
              />
              <CardBody className="space-y-5">
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Parameter</th>
                        <th className="px-4 py-3">Observed Value</th>
                        <th className="px-4 py-3">Unit</th>
                        <th className="px-4 py-3">Reference Range</th>
                        <th className="px-4 py-3">Auto Flag</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {draftResults.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                            This order is a radiology/imaging study without numeric lab parameters.
                          </td>
                        </tr>
                      ) : (
                        draftResults.map((row, idx) => (
                          <tr
                            key={row.parameterName}
                            className={row.flag !== "Normal" ? "bg-rose-50/40" : ""}
                          >
                            <td className="px-4 py-3 font-semibold text-slate-900">{row.parameterName}</td>
                            <td className="px-4 py-2.5">
                              <input
                                type="text"
                                value={row.observedValue}
                                onChange={(e) => handleValueChange(idx, e.target.value)}
                                placeholder="Enter value..."
                                className={`w-28 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold focus:outline-none ${
                                  row.flag !== "Normal"
                                    ? "border-rose-300 bg-rose-50 text-rose-700"
                                    : "border-slate-200 bg-white text-slate-900 focus:border-[#0F9D8A]"
                                }`}
                              />
                            </td>
                            <td className="px-4 py-3 text-slate-600">{row.unit}</td>
                            <td className="px-4 py-3 font-mono text-slate-600">{row.referenceRange}</td>
                            <td className="px-4 py-3">
                              <Badge
                                variant={
                                  row.flag === "Normal"
                                    ? "success"
                                    : row.flag === "Low"
                                    ? "warning"
                                    : "danger"
                                }
                              >
                                {row.flag}
                              </Badge>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Technician / Pathologist Clinical Remarks
                  </label>
                  <textarea
                    rows={3}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Add clinical correlation notes, hemolysis remarks, or follow-up recommendations..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-[#0F9D8A] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <button
                    onClick={() => setPreviewOrder({ ...selectedOrder, results: draftResults, pathologistRemarks: remarks })}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#142D4E] hover:bg-slate-50"
                  >
                    <FileText className="h-4 w-4 text-[#0F9D8A]" />
                    Preview PDF Report
                  </button>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => saveDiagnosticResults(selectedOrder.id, draftResults, remarks)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#0F9D8A] bg-[#E6F7F4] px-4 py-2 text-xs font-semibold text-[#0C8272] hover:bg-[#0F9D8A] hover:text-white"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save Results
                    </button>
                    <button
                      onClick={() => {
                        saveDiagnosticResults(selectedOrder.id, draftResults, remarks);
                        advanceDiagnosticOrder(selectedOrder.id, "Technician Verified", {
                          verifiedBy: currentUser.name,
                        });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#142D4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0E2038]"
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      Technician Verify
                    </button>
                    <button
                      onClick={() => {
                        saveDiagnosticResults(selectedOrder.id, draftResults, remarks);
                        advanceDiagnosticOrder(selectedOrder.id, "Pathologist Approved", {
                          approvedBy: "Dr. Priya Nair, MD, FCAP",
                          approvedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                        });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C8272]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Pathologist Approve
                    </button>
                  </div>
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      )}

      {/* TAB 3: PATHOLOGIST REPORT APPROVAL */}
      {tab === "approval" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {diagnosticOrders.map((ord) => (
            <Card key={ord.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-bold text-[#0F9D8A]">{ord.orderNumber}</p>
                  <h3 className="mt-0.5 text-sm font-bold text-[#142D4E]">{ord.patientName}</h3>
                  <p className="text-xs text-slate-500">{ord.testNames.join(", ")}</p>
                </div>
                <StatusBadge status={ord.status} />
              </div>
              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                <p>
                  <strong>Abnormal Findings:</strong>{" "}
                  {ord.results.filter((r) => r.flag !== "Normal").length} flagged parameters
                </p>
                <p className="mt-1">
                  <strong>Verified By:</strong> {ord.verifiedBy || "Pending"} · <strong>Approved By:</strong>{" "}
                  {ord.approvedBy || "Pending"}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <button
                  onClick={() => setPreviewOrder(ord)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Open Report
                </button>
                {ord.status !== "Pathologist Approved" && ord.status !== "Delivered" && (
                  <button
                    onClick={() =>
                      advanceDiagnosticOrder(ord.id, "Pathologist Approved", {
                        approvedBy: "Dr. Priya Nair, MD, FCAP",
                        approvedAt: "Just now",
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F9D8A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0C8272]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Sign &amp; Approve
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <DiagnosticReportModal order={previewOrder} onClose={() => setPreviewOrder(null)} />
    </div>
  );
}
