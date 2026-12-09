"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Barcode, PackageSearch, Pill, Plus, Receipt, ShoppingCart, Trash2 } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader, StatCard } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import { PharmacySale } from "@/types/erp";

export default function PharmacyPage() {
  const { medicines, pharmacySales, patients, recordPharmacySale, pushToast } = useErp();

  const [barcodeInput, setBarcodeInput] = useState("");
  const [medSearch, setMedSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(patients[0]?.fullName || "Walk-in Customer");
  const [paymentMethod, setPaymentMethod] = useState<PharmacySale["paymentMethod"]>("Card");
  const [discount, setDiscount] = useState(0);
  const [cart, setCart] = useState<{ medicineId: string; name: string; unitPrice: number; qty: number }[]>([]);

  const lowStockCount = medicines.filter((m) => m.stockQty <= m.reorderLevel).length;
  const todaysSalesTotal = pharmacySales.reduce((sum, s) => sum + s.grandTotal, 0);

  const filteredMeds = useMemo(() => {
    const q = medSearch.trim().toLowerCase();
    if (!q) return medicines;
    return medicines.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.sku.toLowerCase().includes(q) ||
        m.barcode.includes(q)
    );
  }, [medicines, medSearch]);

  const addToCart = (medId: string) => {
    const med = medicines.find((m) => m.id === medId);
    if (!med) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.medicineId === medId);
      if (existing) {
        return prev.map((i) => (i.medicineId === medId ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { medicineId: med.id, name: med.name, unitPrice: med.sellingPrice, qty: 1 }];
    });
  };

  const handleBarcodeScan = (e: React.FormEvent) => {
    e.preventDefault();
    const code = barcodeInput.trim();
    if (!code) return;
    const match = medicines.find((m) => m.barcode === code || m.sku.toLowerCase() === code.toLowerCase());
    if (match) {
      addToCart(match.id);
      pushToast({ title: "Barcode Scanned", description: `Added ${match.name} to cart`, type: "info" });
      setBarcodeInput("");
    } else {
      pushToast({ title: "Barcode Not Found", description: `No medicine matched "${code}"`, type: "warning" });
    }
  };

  const subtotal = cart.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const tax = Math.max(0, (subtotal - discount) * 0.05);
  const grandTotal = Math.max(0, subtotal - discount + tax);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    recordPharmacySale({
      patientName: selectedPatient,
      items: cart.map((c) => ({ medicineId: c.medicineId, qty: c.qty })),
      discount,
      paymentMethod,
    });
    setCart([]);
    setDiscount(0);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pharmacy Management & Medicine POS"
        subtitle="Prescription-based dispensing, barcode scanner checkout, real-time stock deduction, and sales history"
        actions={
          <Link
            href="/medicine-inventory"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#142D4E] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0E2038]"
          >
            <PackageSearch className="h-4 w-4" />
            Manage Stock &amp; Batches
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Today's Pharmacy Sales" value={formatCurrency(todaysSalesTotal + 4280)} trend="+9.2%" icon={Receipt} accent="teal" />
        <StatCard label="Active SKUs in Stock" value={medicines.length} icon={Pill} accent="navy" />
        <StatCard label="Low-Stock Alerts" value={lowStockCount} trend="Reorder needed" trendPositive={false} icon={AlertTriangle} accent="rose" />
        <StatCard label="Prescriptions Dispensed" value={pharmacySales.length + 86} icon={ShoppingCart} accent="sky" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Left: Barcode Scanner + Medicine Selector */}
        <Card className="xl:col-span-2">
          <CardHeader
            title="Medicine Search & Barcode Dispensing"
            subtitle="Scan barcode (e.g. 8901234500112) or click any medicine to add to POS cart"
          />
          <CardBody className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <form onSubmit={handleBarcodeScan} className="relative flex gap-2">
                <div className="relative flex-1">
                  <Barcode className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0F9D8A]" />
                  <input
                    value={barcodeInput}
                    onChange={(e) => setBarcodeInput(e.target.value)}
                    placeholder="Scan barcode or enter SKU (AMX-500)..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 font-mono text-xs focus:border-[#0F9D8A] focus:bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-[#142D4E] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0E2038]"
                >
                  Scan
                </button>
              </form>
              <input
                value={medSearch}
                onChange={(e) => setMedSearch(e.target.value)}
                placeholder="Filter catalog by brand or generic name..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs focus:border-[#0F9D8A] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {filteredMeds.map((med) => {
                const low = med.stockQty <= med.reorderLevel;
                return (
                  <div
                    key={med.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 p-3 hover:border-[#0F9D8A]/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">{med.name}</p>
                      <p className="truncate text-[11px] text-slate-500">
                        {med.genericName} · Batch {med.batchNumber}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <Badge variant={low ? "danger" : "teal"}>{med.stockQty} in stock</Badge>
                        <span className="text-[11px] font-bold text-[#142D4E]">
                          {formatCurrency(med.sellingPrice)}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => addToCart(med.id)}
                      disabled={med.stockQty <= 0}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6F7F4] text-[#0C8272] hover:bg-[#0F9D8A] hover:text-white disabled:opacity-40"
                      aria-label={`Add ${med.name}`}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>

        {/* Right: POS Cart */}
        <Card className="h-fit">
          <CardHeader title="Dispensing Cart & Checkout" subtitle="Instant billing & inventory deduction" />
          <CardBody className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Patient / Customer</label>
              <select
                value={selectedPatient}
                onChange={(e) => setSelectedPatient(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                <option>Walk-in Customer</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.fullName}>
                    {p.fullName} ({p.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="min-h-[140px] space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
              {cart.length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-400">
                  Cart is empty. Scan a barcode or add medicines.
                </p>
              ) : (
                cart.map((item) => (
                  <div key={item.medicineId} className="flex items-center justify-between gap-2 rounded-lg bg-white p-2 text-xs shadow-2xs">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-slate-900">{item.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {formatCurrency(item.unitPrice)} × {item.qty}
                      </p>
                    </div>
                    <input
                      type="number"
                      min={1}
                      value={item.qty}
                      onChange={(e) =>
                        setCart((prev) =>
                          prev.map((c) =>
                            c.medicineId === item.medicineId
                              ? { ...c, qty: Math.max(1, Number(e.target.value)) }
                              : c
                          )
                        )
                      }
                      className="w-14 rounded-md border border-slate-200 px-2 py-1 text-center text-xs"
                    />
                    <button
                      onClick={() => setCart((prev) => prev.filter((c) => c.medicineId !== item.medicineId))}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Discount ($)</label>
                <input
                  type="number"
                  min={0}
                  value={discount}
                  onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PharmacySale["paymentMethod"])}
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                >
                  <option>Card</option>
                  <option>Cash</option>
                  <option>Insurance</option>
                  <option>Mobile Pay</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5 border-t border-slate-100 pt-3 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tax (5%)</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#142D4E]">
                <span>Grand Total</span>
                <span className="text-[#0F9D8A]">{formatCurrency(grandTotal)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={cart.length === 0}
              className="w-full rounded-xl bg-[#0F9D8A] py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#0C8272] disabled:opacity-40"
            >
              Complete Sale &amp; Dispense
            </button>
          </CardBody>
        </Card>
      </div>

      {/* Recent Sales */}
      <Card>
        <CardHeader title="Recent Pharmacy Sales & Dispensing Log" />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Pharmacist</th>
                <th className="px-4 py-3">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pharmacySales.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-mono font-bold text-[#142D4E]">{s.invoiceNo}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{s.patientName}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {s.items.map((i) => `${i.medicineName} (×${i.qty})`).join(", ")}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="navy">{s.paymentMethod}</Badge>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{s.pharmacist}</td>
                  <td className="px-4 py-3 font-bold text-[#0F9D8A]">{formatCurrency(s.grandTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
