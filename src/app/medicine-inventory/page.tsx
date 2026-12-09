"use client";

import React, { useState } from "react";
import { AlertTriangle, CalendarX2, Package, Plus } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/Card";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Medicine } from "@/types/erp";
import { formatCurrency } from "@/lib/utils";

export default function MedicineInventoryPage() {
  const { medicines, addMedicine } = useErp();
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    sku: "",
    barcode: "",
    name: "",
    genericName: "",
    category: "Antibiotics" as Medicine["category"],
    manufacturer: "",
    batchNumber: "",
    expiryDate: "2028-06-30",
    stockQty: 100,
    reorderLevel: 40,
    unitPrice: 1.0,
    sellingPrice: 2.5,
    supplier: "MedSupply Global",
    location: "Shelf A-10",
  });

  const lowStock = medicines.filter((m) => m.stockQty <= m.reorderLevel);
  const nearExpiry = medicines.filter((m) => m.expiryDate <= "2027-03-01");
  const totalValue = medicines.reduce((s, m) => s + m.stockQty * m.unitPrice, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addMedicine(form);
    setModalOpen(false);
  };

  const columns: Column<Medicine>[] = [
    {
      key: "sku",
      header: "SKU / Barcode",
      sortable: true,
      render: (m) => (
        <div>
          <p className="font-mono font-bold text-[#142D4E]">{m.sku}</p>
          <p className="font-mono text-[10px] text-slate-400">{m.barcode}</p>
        </div>
      ),
    },
    {
      key: "name",
      header: "Medicine & Generic",
      sortable: true,
      render: (m) => (
        <div>
          <p className="font-semibold text-slate-900">{m.name}</p>
          <p className="text-[11px] text-slate-500">
            {m.genericName} · {m.manufacturer}
          </p>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      render: (m) => <Badge variant="navy">{m.category}</Badge>,
    },
    {
      key: "batchNumber",
      header: "Batch & Expiry",
      sortable: true,
      render: (m) => {
        const expiringSoon = m.expiryDate <= "2027-03-01";
        return (
          <div>
            <p className="font-mono text-xs text-slate-800">{m.batchNumber}</p>
            <p className={`text-[11px] font-medium ${expiringSoon ? "text-rose-600" : "text-slate-500"}`}>
              Exp: {m.expiryDate}
            </p>
          </div>
        );
      },
    },
    {
      key: "stockQty",
      header: "Stock Level",
      sortable: true,
      sortValue: (m) => m.stockQty,
      render: (m) => {
        const low = m.stockQty <= m.reorderLevel;
        return (
          <div>
            <Badge variant={low ? "danger" : "success"} dot>
              {m.stockQty} units
            </Badge>
            <p className="mt-0.5 text-[10px] text-slate-400">Reorder at {m.reorderLevel}</p>
          </div>
        );
      },
    },
    {
      key: "sellingPrice",
      header: "Unit / Sale Price",
      sortable: true,
      sortValue: (m) => m.sellingPrice,
      render: (m) => (
        <div>
          <p className="font-bold text-[#0F9D8A]">{formatCurrency(m.sellingPrice)}</p>
          <p className="text-[10px] text-slate-400">Cost {formatCurrency(m.unitPrice)}</p>
        </div>
      ),
    },
    {
      key: "supplier",
      header: "Supplier & Bin",
      render: (m) => (
        <div>
          <p className="font-medium text-slate-800">{m.supplier}</p>
          <p className="text-[11px] text-slate-500">{m.location}</p>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medicine Inventory & Batch Control"
        subtitle="Batch tracking, expiry surveillance, low-stock reorder alerts, and pharmaceutical supplier catalog"
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0C8272]"
          >
            <Plus className="h-4 w-4" />
            Add Medicine Batch
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total SKUs" value={medicines.length} icon={Package} accent="navy" />
        <StatCard label="Low-Stock Items" value={lowStock.length} icon={AlertTriangle} accent="rose" />
        <StatCard label="Near Expiry (< 90d)" value={nearExpiry.length} icon={CalendarX2} accent="amber" />
        <StatCard label="Inventory Cost Value" value={formatCurrency(totalValue)} icon={Package} accent="teal" />
      </div>

      <DataTable
        data={medicines}
        columns={columns}
        searchPlaceholder="Search medicine name, generic, SKU, batch, supplier..."
        searchKeys={["name", "genericName", "sku", "barcode", "batchNumber", "supplier"]}
        exportFilename="medcore-medicine-inventory"
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Medicine Stock Batch" size="lg">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Medicine Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Generic Name *</label>
              <input
                required
                value={form.genericName}
                onChange={(e) => setForm({ ...form, genericName: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">SKU *</label>
              <input
                required
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Barcode *</label>
              <input
                required
                value={form.barcode}
                onChange={(e) => setForm({ ...form, barcode: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Batch Number *</label>
              <input
                required
                value={form.batchNumber}
                onChange={(e) => setForm({ ...form, batchNumber: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Expiry Date *</label>
              <input
                type="date"
                required
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Stock Quantity *</label>
              <input
                type="number"
                required
                value={form.stockQty}
                onChange={(e) => setForm({ ...form, stockQty: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Selling Price ($) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={form.sellingPrice}
                onChange={(e) => setForm({ ...form, sellingPrice: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0F9D8A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0C8272]"
            >
              Add to Inventory
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
