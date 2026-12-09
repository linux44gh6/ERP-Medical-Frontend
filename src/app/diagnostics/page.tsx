"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  FlaskConical,
  Microscope,
  Plus,
  TestTube2,
} from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader, StatCard } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { DiagnosticReportModal } from "@/components/diagnostics/DiagnosticReportModal";
import { DiagnosticCategory, DiagnosticOrder } from "@/types/erp";
import { formatCurrency } from "@/lib/utils";

const ALL_CATEGORIES: DiagnosticCategory[] = [
  "Hematology",
  "Biochemistry",
  "Immunology",
  "Microbiology",
  "Pathology",
  "Urine Analysis",
  "Hormone Tests",
  "Radiology",
  "ECG",
  "Ultrasonography",
  "X-Ray",
  "CT Scan",
  "MRI",
];

const WORKFLOW_STEPS = [
  "1. Order Created",
  "2. Invoice Paid",
  "3. Sample Collected",
  "4. Barcode Tracked",
  "5. Lab Processing",
  "6. Results Entered",
  "7. Tech Verified",
  "8. Pathologist Approved",
  "9. Report Delivered",
];

export default function DiagnosticsPage() {
  const {
    diagnosticOrders,
    testCatalog,
    patients,
    doctors,
    invoices,
    createDiagnosticOrder,
    advanceDiagnosticOrder,
    addDiagnosticTest,
  } = useErp();

  const [tab, setTab] = useState<"orders" | "catalog" | "billing">("orders");
  const [catFilter, setCatFilter] = useState<string>("All");
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [addTestModalOpen, setAddTestModalOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("action") === "new") {
      setOrderModalOpen(true);
    }
  }, []);
  const [previewOrder, setPreviewOrder] = useState<DiagnosticOrder | null>(null);

  // Order creation state
  const [orderForm, setOrderForm] = useState({
    patientId: patients[0]?.id || "",
    referringDoctor: doctors[0]?.name || "",
    priority: "Routine" as DiagnosticOrder["priority"],
    testIds: ["TST-001"] as string[],
  });

  // Add test catalog form
  const [testForm, setTestForm] = useState({
    code: "",
    name: "",
    category: "Hematology" as DiagnosticCategory,
    price: 50,
    sampleType: "Serum (4 mL)",
    turnaroundTime: "4 Hours",
    preparation: "No special preparation",
  });

  const filteredCatalog = useMemo(() => {
    if (catFilter === "All") return testCatalog;
    return testCatalog.filter((t) => t.category === catFilter);
  }, [testCatalog, catFilter]);

  const diagnosticInvoices = useMemo(
    () => invoices.filter((i) => i.department === "Diagnostic"),
    [invoices]
  );

  const selectedTestsTotal = useMemo(
    () =>
      testCatalog
        .filter((t) => orderForm.testIds.includes(t.id))
        .reduce((sum, t) => sum + t.price, 0),
    [testCatalog, orderForm.testIds]
  );

  const toggleTestSelection = (id: string) => {
    setOrderForm((prev) => ({
      ...prev,
      testIds: prev.testIds.includes(id)
        ? prev.testIds.filter((x) => x !== id)
        : [...prev.testIds, id],
    }));
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderForm.testIds.length === 0) return;
    createDiagnosticOrder(orderForm);
    setOrderModalOpen(false);
  };

  const handleAddTest = (e: React.FormEvent) => {
    e.preventDefault();
    addDiagnosticTest({
      ...testForm,
      parameters: [{ name: "Primary Result", unit: "Units", referenceRange: "Within Normal Limits" }],
    });
    setAddTestModalOpen(false);
    setTestForm({
      code: "",
      name: "",
      category: "Hematology",
      price: 50,
      sampleType: "Serum (4 mL)",
      turnaroundTime: "4 Hours",
      preparation: "No special preparation",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Diagnostic Center Management"
        subtitle="End-to-end diagnostic ordering, 13-category test catalog, sample lifecycle, pathologist sign-off, and automated billing"
        actions={
          <>
            <Link
              href="/laboratory"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#142D4E] hover:bg-slate-50"
            >
              <FlaskConical className="h-4 w-4 text-[#0F9D8A]" />
              Open Lab Workbench
            </Link>
            <button
              onClick={() => setOrderModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#0C8272]"
            >
              <Plus className="h-4 w-4" />
              Create Diagnostic Order
            </button>
          </>
        }
      />

      {/* 6 Diagnostic Dashboard KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total Tests Today" value={diagnosticOrders.length + 124} icon={Microscope} accent="navy" />
        <StatCard
          label="Pending Tests"
          value={diagnosticOrders.filter((o) => o.status === "Ordered").length + 14}
          icon={Clock}
          accent="amber"
        />
        <StatCard
          label="Samples Collected"
          value={diagnosticOrders.filter((o) => o.status === "Sample Collected").length + 32}
          icon={TestTube2}
          accent="sky"
        />
        <StatCard
          label="Tests In Progress"
          value={diagnosticOrders.filter((o) => o.status === "In Lab Processing" || o.status === "Results Entered").length + 19}
          icon={FlaskConical}
          accent="violet"
        />
        <StatCard
          label="Awaiting Approval"
          value={diagnosticOrders.filter((o) => o.status === "Technician Verified").length + 6}
          icon={ClipboardCheck}
          accent="rose"
        />
        <StatCard
          label="Reports Completed"
          value={diagnosticOrders.filter((o) => o.status === "Pathologist Approved" || o.status === "Delivered").length + 53}
          icon={CheckCircle2}
          accent="teal"
        />
      </div>

      {/* Diagnostic Workflow Pipeline Banner */}
      <Card className="p-4">
        <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Integrated Diagnostic Lifecycle Pipeline
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {WORKFLOW_STEPS.map((step, idx) => (
            <div key={step} className="flex items-center gap-2">
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-[#142D4E]">
                {step}
              </span>
              {idx < WORKFLOW_STEPS.length - 1 && <span className="text-slate-300">→</span>}
            </div>
          ))}
        </div>
      </Card>

      {/* Module Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex gap-1.5">
          {[
            { id: "orders", label: `Test Orders & Workflow (${diagnosticOrders.length})` },
            { id: "catalog", label: `Test Catalog (${testCatalog.length} Tests · 13 Categories)` },
            { id: "billing", label: `Diagnostic Billing (${diagnosticInvoices.length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                tab === t.id
                  ? "bg-[#142D4E] text-white"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {tab === "catalog" && (
          <button
            onClick={() => setAddTestModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#142D4E] hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Catalog Test
          </button>
        )}
      </div>

      {/* TAB 1: ORDERS & WORKFLOW */}
      {tab === "orders" && (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order &amp; Barcode</th>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Tests Ordered</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Workflow Status</th>
                  <th className="px-4 py-3">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {diagnosticOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <p className="font-mono font-bold text-[#142D4E]">{ord.orderNumber}</p>
                      <p className="font-mono text-[11px] text-slate-500">{ord.sampleBarcode}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{ord.patientName}</p>
                      <p className="text-[11px] text-slate-500">Ref: {ord.referringDoctor}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-800">{ord.testNames.join(", ")}</p>
                      <p className="text-[11px] text-slate-500">{ord.category} · {ord.sampleType}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={ord.priority} />
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-900">{formatCurrency(ord.totalAmount)}</p>
                      <StatusBadge status={ord.paymentStatus} />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={ord.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {ord.status === "Ordered" && (
                          <button
                            onClick={() =>
                              advanceDiagnosticOrder(ord.id, "Sample Collected", {
                                collectedBy: "Daniel Okafor",
                                collectedAt: "Just now",
                              })
                            }
                            className="rounded-lg bg-sky-50 px-2.5 py-1.5 text-[11px] font-semibold text-sky-700 hover:bg-sky-600 hover:text-white"
                          >
                            Collect Sample
                          </button>
                        )}
                        {ord.status === "Sample Collected" && (
                          <button
                            onClick={() => advanceDiagnosticOrder(ord.id, "In Lab Processing")}
                            className="rounded-lg bg-violet-50 px-2.5 py-1.5 text-[11px] font-semibold text-violet-700 hover:bg-violet-600 hover:text-white"
                          >
                            Start Lab Run
                          </button>
                        )}
                        {ord.status === "Technician Verified" && (
                          <button
                            onClick={() =>
                              advanceDiagnosticOrder(ord.id, "Pathologist Approved", {
                                approvedBy: "Dr. Priya Nair, MD, FCAP",
                                approvedAt: "Just now",
                              })
                            }
                            className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-600 hover:text-white"
                          >
                            Approve Report
                          </button>
                        )}
                        <button
                          onClick={() => setPreviewOrder(ord)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#142D4E] hover:border-[#0F9D8A] hover:text-[#0F9D8A]"
                        >
                          <FileText className="h-3 w-3" />
                          Report
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 2: TEST CATALOG (13 CATEGORIES) */}
      {tab === "catalog" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {["All", ...ALL_CATEGORIES].map((cat) => (
              <button
                key={cat}
                onClick={() => setCatFilter(cat)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                  catFilter === cat
                    ? "bg-[#0F9D8A] text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredCatalog.map((test) => (
              <Card key={test.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge variant="teal">{test.category}</Badge>
                    <h3 className="mt-2 text-sm font-bold text-[#142D4E]">{test.name}</h3>
                    <p className="font-mono text-[11px] text-slate-400">Code: {test.code} · TAT: {test.turnaroundTime}</p>
                  </div>
                  <span className="text-base font-bold text-[#0F9D8A]">{formatCurrency(test.price)}</span>
                </div>
                <div className="mt-3 space-y-1 text-xs text-slate-600">
                  <p>
                    <strong className="text-slate-800">Sample:</strong> {test.sampleType}
                  </p>
                  <p>
                    <strong className="text-slate-800">Prep:</strong> {test.preparation}
                  </p>
                </div>
                <div className="mt-3 border-t border-slate-100 pt-2.5">
                  <p className="mb-1.5 text-[10px] font-semibold uppercase text-slate-400">
                    Parameters ({test.parameters.length})
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {test.parameters.map((p) => (
                      <span
                        key={p.name}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700"
                      >
                        {p.name} ({p.referenceRange})
                      </span>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: DIAGNOSTIC BILLING */}
      {tab === "billing" && (
        <Card>
          <CardHeader title="Diagnostic Center Billing & Invoices" subtitle="Automatically generated upon test ordering" />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Invoice No</th>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Paid</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {diagnosticInvoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="px-4 py-3 font-mono font-bold text-[#142D4E]">{inv.invoiceNo}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{inv.patientName}</td>
                    <td className="px-4 py-3 text-slate-600">{inv.date}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">{formatCurrency(inv.totalAmount)}</td>
                    <td className="px-4 py-3 text-emerald-700 font-semibold">{formatCurrency(inv.paidAmount)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={inv.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Create Diagnostic Order Modal */}
      <Modal
        open={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        title="Create New Diagnostic Order"
        subtitle="Select patient, referring physician, and investigations — generates sample barcode & invoice automatically"
        size="xl"
      >
        <form onSubmit={handleCreateOrder} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Patient *</label>
              <select
                value={orderForm.patientId}
                onChange={(e) => setOrderForm({ ...orderForm, patientId: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.id})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Referring Doctor</label>
              <select
                value={orderForm.referringDoctor}
                onChange={(e) => setOrderForm({ ...orderForm, referringDoctor: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Priority</label>
              <select
                value={orderForm.priority}
                onChange={(e) =>
                  setOrderForm({ ...orderForm, priority: e.target.value as DiagnosticOrder["priority"] })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                <option>Routine</option>
                <option>Urgent</option>
                <option>STAT</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">
              Select Diagnostic Tests ({orderForm.testIds.length} selected)
            </label>
            <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
              {testCatalog.map((t) => {
                const checked = orderForm.testIds.includes(t.id);
                return (
                  <label
                    key={t.id}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border p-2.5 text-xs transition-colors ${
                      checked ? "border-[#0F9D8A] bg-[#E6F7F4]/60" : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleTestSelection(t.id)}
                        className="accent-[#0F9D8A]"
                      />
                      <span>
                        <strong className="block text-slate-900">{t.name}</strong>
                        <span className="text-[10px] text-slate-500">{t.category}</span>
                      </span>
                    </span>
                    <span className="font-bold text-[#142D4E]">{formatCurrency(t.price)}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
            <span className="text-xs font-semibold text-slate-600">Estimated Diagnostic Invoice Total</span>
            <span className="text-lg font-bold text-[#0F9D8A]">{formatCurrency(selectedTestsTotal)}</span>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setOrderModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={orderForm.testIds.length === 0}
              className="rounded-lg bg-[#0F9D8A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0C8272] disabled:opacity-50"
            >
              Create Order &amp; Generate Invoice
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Test to Catalog Modal */}
      <Modal open={addTestModalOpen} onClose={() => setAddTestModalOpen(false)} title="Add Test to Diagnostic Catalog">
        <form onSubmit={handleAddTest} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Test Code *</label>
              <input
                required
                value={testForm.code}
                onChange={(e) => setTestForm({ ...testForm, code: e.target.value })}
                placeholder="e.g. BIO-HBA1C"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Category *</label>
              <select
                value={testForm.category}
                onChange={(e) => setTestForm({ ...testForm, category: e.target.value as DiagnosticCategory })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                {ALL_CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Test Name *</label>
              <input
                required
                value={testForm.name}
                onChange={(e) => setTestForm({ ...testForm, name: e.target.value })}
                placeholder="e.g. HbA1c Glycated Hemoglobin"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Price (USD) *</label>
              <input
                type="number"
                required
                value={testForm.price}
                onChange={(e) => setTestForm({ ...testForm, price: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Turnaround Time</label>
              <input
                value={testForm.turnaroundTime}
                onChange={(e) => setTestForm({ ...testForm, turnaroundTime: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Sample Requirement</label>
              <input
                value={testForm.sampleType}
                onChange={(e) => setTestForm({ ...testForm, sampleType: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setAddTestModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0F9D8A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0C8272]"
            >
              Save Test
            </button>
          </div>
        </form>
      </Modal>

      <DiagnosticReportModal order={previewOrder} onClose={() => setPreviewOrder(null)} />
    </div>
  );
}
