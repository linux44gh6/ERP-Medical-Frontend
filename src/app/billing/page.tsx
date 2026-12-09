"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Activity, CreditCard, DollarSign, FileText, Plus, Printer, Receipt } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/Card";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Invoice } from "@/types/erp";
import { formatCurrency } from "@/lib/utils";

export default function BillingPage() {
  const { invoices, patients, settings, createInvoice, recordInvoicePayment } = useErp();

  const [deptFilter, setDeptFilter] = useState("All");
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [payTarget, setPayTarget] = useState<Invoice | null>(null);
  const [payAmount, setPayAmount] = useState(0);
  const [payMethod, setPayMethod] = useState("Card");
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("action") === "new") {
      setCreateOpen(true);
    }
  }, []);

  const handlePrintInvoice = () => {
    document.body.classList.add("printing-report");
    window.print();
    setTimeout(() => document.body.classList.remove("printing-report"), 300);
  };

  const [newInv, setNewInv] = useState({
    patientId: patients[0]?.id || "",
    department: "OPD" as Invoice["department"],
    description: "Specialist Consultation & Procedures",
    amount: 220,
    discount: 0,
  });

  const filtered = useMemo(
    () => (deptFilter === "All" ? invoices : invoices.filter((i) => i.department === deptFilter)),
    [invoices, deptFilter]
  );

  const totalBilled = invoices.reduce((s, i) => s + i.totalAmount, 0);
  const totalCollected = invoices.reduce((s, i) => s + i.paidAmount, 0);
  const totalDue = totalBilled - totalCollected;

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const pt = patients.find((p) => p.id === newInv.patientId);
    if (!pt) return;
    const tax = Number(((newInv.amount - newInv.discount) * (settings.taxRate / 100)).toFixed(2));
    const total = Number((newInv.amount - newInv.discount + tax).toFixed(2));
    createInvoice({
      patientId: pt.id,
      patientName: pt.fullName,
      department: newInv.department,
      date: new Date().toISOString().slice(0, 10),
      dueDate: new Date().toISOString().slice(0, 10),
      items: [{ description: newInv.description, qty: 1, unitPrice: newInv.amount, total: newInv.amount }],
      subtotal: newInv.amount,
      discount: newInv.discount,
      tax,
      totalAmount: total,
      paidAmount: 0,
      status: "Unpaid",
    });
    setCreateOpen(false);
  };

  const columns: Column<Invoice>[] = [
    {
      key: "invoiceNo",
      header: "Invoice #",
      sortable: true,
      render: (inv) => <span className="font-mono font-bold text-[#142D4E]">{inv.invoiceNo}</span>,
    },
    {
      key: "patientName",
      header: "Patient",
      sortable: true,
      render: (inv) => (
        <div>
          <p className="font-semibold text-slate-900">{inv.patientName}</p>
          <p className="text-[11px] text-slate-500">{inv.patientId}</p>
        </div>
      ),
    },
    {
      key: "department",
      header: "Service Line",
      render: (inv) => <Badge variant="navy">{inv.department}</Badge>,
    },
    {
      key: "date",
      header: "Issue Date",
      sortable: true,
      render: (inv) => <span className="text-slate-600">{inv.date}</span>,
    },
    {
      key: "totalAmount",
      header: "Total / Paid",
      sortable: true,
      sortValue: (inv) => inv.totalAmount,
      render: (inv) => (
        <div>
          <p className="font-bold text-slate-900">{formatCurrency(inv.totalAmount)}</p>
          <p className="text-[11px] text-emerald-700">Paid {formatCurrency(inv.paidAmount)}</p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (inv) => <StatusBadge status={inv.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      render: (inv) => {
        const due = inv.totalAmount - inv.paidAmount;
        return (
          <div className="flex items-center gap-1.5">
            {due > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setPayTarget(inv);
                  setPayAmount(Number(due.toFixed(2)));
                }}
                className="rounded-lg bg-[#0F9D8A] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0C8272]"
              >
                Collect
              </button>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setPreviewInvoice(inv);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#142D4E] hover:bg-slate-50"
            >
              <FileText className="h-3 w-3" />
              Invoice
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing & Financial Management"
        subtitle="Unified OPD, IPD, Diagnostic, Pharmacy, and Emergency invoicing with payment collection & printable layouts"
        actions={
          <button
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0C8272]"
          >
            <Plus className="h-4 w-4" />
            Generate Invoice
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Billed" value={formatCurrency(totalBilled)} icon={Receipt} accent="navy" />
        <StatCard label="Collected Revenue" value={formatCurrency(totalCollected)} icon={DollarSign} accent="teal" />
        <StatCard label="Outstanding Dues" value={formatCurrency(totalDue)} icon={CreditCard} accent="rose" />
        <StatCard label="Total Invoices" value={invoices.length} icon={FileText} accent="sky" />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        searchPlaceholder="Search invoice #, patient name, department..."
        searchKeys={["invoiceNo", "patientName", "department", "status"]}
        exportFilename="medcore-invoices"
        filterSlot={
          <div className="flex flex-wrap gap-1">
            {["All", "OPD", "IPD", "Diagnostic", "Pharmacy", "Emergency"].map((d) => (
              <button
                key={d}
                onClick={() => setDeptFilter(d)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                  deptFilter === d
                    ? "bg-[#142D4E] text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        }
      />

      {/* Collect Payment Modal */}
      <Modal
        open={Boolean(payTarget)}
        onClose={() => setPayTarget(null)}
        title={`Collect Payment — ${payTarget?.invoiceNo}`}
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            Patient: <strong className="text-slate-900">{payTarget?.patientName}</strong>
          </p>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Payment Amount ($)</label>
            <input
              type="number"
              step="0.01"
              value={payAmount}
              onChange={(e) => setPayAmount(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Payment Method</label>
            <select
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            >
              <option>Card</option>
              <option>Cash</option>
              <option>Insurance Settlement</option>
              <option>Bank Transfer</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              onClick={() => setPayTarget(null)}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                if (payTarget) recordInvoicePayment(payTarget.id, payAmount, payMethod);
                setPayTarget(null);
              }}
              className="rounded-lg bg-[#0F9D8A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C8272]"
            >
              Confirm Payment
            </button>
          </div>
        </div>
      </Modal>

      {/* Create Invoice Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Generate Patient Invoice">
        <form onSubmit={handleCreateInvoice} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Patient</label>
              <select
                value={newInv.patientId}
                onChange={(e) => setNewInv({ ...newInv, patientId: e.target.value })}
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
              <label className="mb-1 block text-xs font-semibold text-slate-700">Department</label>
              <select
                value={newInv.department}
                onChange={(e) => setNewInv({ ...newInv, department: e.target.value as Invoice["department"] })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                <option>OPD</option>
                <option>IPD</option>
                <option>Diagnostic</option>
                <option>Pharmacy</option>
                <option>Clinic</option>
                <option>Emergency</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Line Item Description</label>
              <input
                required
                value={newInv.description}
                onChange={(e) => setNewInv({ ...newInv, description: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Amount ($)</label>
              <input
                type="number"
                required
                value={newInv.amount}
                onChange={(e) => setNewInv({ ...newInv, amount: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Discount ($)</label>
              <input
                type="number"
                value={newInv.discount}
                onChange={(e) => setNewInv({ ...newInv, discount: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0F9D8A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0C8272]"
            >
              Issue Invoice
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Invoice Preview Modal */}
      <Modal
        open={Boolean(previewInvoice)}
        onClose={() => setPreviewInvoice(null)}
        title={`Invoice Preview — ${previewInvoice?.invoiceNo}`}
        size="xl"
        footer={
          <>
            <button
              onClick={() => setPreviewInvoice(null)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
            >
              Close
            </button>
            <button
              onClick={handlePrintInvoice}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F9D8A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B7D6E]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Invoice (A4)
            </button>
          </>
        }
      >
        {previewInvoice && (
          <div className="printable-report-sheet rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F9D8A] text-white">
                  <Activity className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#142D4E]">{settings.hospitalName}</h3>
                  <p className="text-[11px] text-slate-500">{settings.address}</p>
                  <p className="text-[11px] text-slate-500">{settings.phone} · {settings.email}</p>
                </div>
              </div>
              <div className="text-right text-xs">
                <p className="text-lg font-bold text-[#142D4E]">INVOICE</p>
                <p className="font-mono font-semibold text-[#0F9D8A]">{previewInvoice.invoiceNo}</p>
                <p className="text-[11px] text-slate-500">Issued: {previewInvoice.date} · Due: {previewInvoice.dueDate}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap justify-between gap-4 text-xs">
              <div>
                <p className="text-[10px] font-semibold uppercase text-slate-400">Bill To</p>
                <p className="mt-0.5 text-sm font-bold text-slate-900">{previewInvoice.patientName}</p>
                <p className="text-slate-500">Patient ID: {previewInvoice.patientId}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-semibold uppercase text-slate-400">Department</p>
                <p className="mt-0.5 font-semibold text-slate-900">{previewInvoice.department} Billing</p>
                <div className="mt-1">
                  <StatusBadge status={previewInvoice.status} />
                </div>
              </div>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Description</th>
                    <th className="px-4 py-2.5 text-right">Qty</th>
                    <th className="px-4 py-2.5 text-right">Unit Price</th>
                    <th className="px-4 py-2.5 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {previewInvoice.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-2.5 font-medium text-slate-800">{item.description}</td>
                      <td className="px-4 py-2.5 text-right text-slate-600">{item.qty}</td>
                      <td className="px-4 py-2.5 text-right text-slate-600">{formatCurrency(item.unitPrice)}</td>
                      <td className="px-4 py-2.5 text-right font-semibold text-slate-900">{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex justify-end">
              <div className="w-64 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatCurrency(previewInvoice.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Discount</span>
                  <span>-{formatCurrency(previewInvoice.discount)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Tax ({settings.taxRate}%)</span>
                  <span>{formatCurrency(previewInvoice.tax)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-[#142D4E]">
                  <span>Total Amount</span>
                  <span>{formatCurrency(previewInvoice.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Amount Paid</span>
                  <span>{formatCurrency(previewInvoice.paidAmount)}</span>
                </div>
                <div className="flex justify-between text-rose-600 font-bold">
                  <span>Balance Due</span>
                  <span>{formatCurrency(Math.max(0, previewInvoice.totalAmount - previewInvoice.paidAmount))}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
