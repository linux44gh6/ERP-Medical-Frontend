"use client";

import React, { useState } from "react";
import { Building2, DollarSign, MapPin, Microscope, Phone, Plus, Users } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, StatCard } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { formatCompactCurrency } from "@/lib/utils";

export default function ClinicsPage() {
  const { clinics, addClinic } = useErp();
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    name: "",
    code: "",
    city: "",
    address: "",
    phone: "",
    manager: "",
    activeDoctors: 6,
  });

  const totalRevenue = clinics.reduce((s, c) => s + c.monthlyRevenue, 0);
  const totalDaily = clinics.reduce((s, c) => s + c.dailyPatients, 0);
  const totalReferrals = clinics.reduce((s, c) => s + c.diagnosticReferrals, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addClinic({ ...form, status: "Operational" });
    setModalOpen(false);
    setForm({ name: "", code: "", city: "", address: "", phone: "", manager: "", activeDoctors: 6 });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Multi-Branch Clinic Management"
        subtitle="Independent clinic branch operations, doctor rosters, diagnostic referrals, and branch revenue reporting"
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0C8272]"
          >
            <Plus className="h-4 w-4" />
            Register Clinic Branch
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active Clinic Branches" value={clinics.length} icon={Building2} accent="navy" />
        <StatCard label="Daily Clinic Footfall" value={totalDaily} trend="+7.8%" icon={Users} accent="teal" />
        <StatCard label="Diagnostic Referrals" value={totalReferrals} subtext="Sent to Central Lab" icon={Microscope} accent="sky" />
        <StatCard label="Monthly Clinic Revenue" value={formatCompactCurrency(totalRevenue)} trend="+11.2%" icon={DollarSign} accent="emerald" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {clinics.map((c) => (
          <Card key={c.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="navy">{c.code}</Badge>
                  <StatusBadge status={c.status} />
                </div>
                <h3 className="mt-2 text-base font-bold text-[#142D4E]">{c.name}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-[#0F9D8A]" />
                  {c.address}, {c.city}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                  <Phone className="h-3.5 w-3.5 text-[#0F9D8A]" />
                  {c.phone} · Manager: <strong className="text-slate-700">{c.manager}</strong>
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-slate-500">Monthly Revenue</p>
                <p className="text-lg font-bold text-[#0F9D8A]">{formatCompactCurrency(c.monthlyRevenue)}</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 text-center">
              <div className="rounded-xl bg-slate-50 p-2.5">
                <p className="text-base font-bold text-[#142D4E]">{c.activeDoctors}</p>
                <p className="text-[11px] text-slate-500">Doctors</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5">
                <p className="text-base font-bold text-[#142D4E]">{c.dailyPatients}</p>
                <p className="text-[11px] text-slate-500">Daily Visits</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5">
                <p className="text-base font-bold text-[#0F9D8A]">{c.diagnosticReferrals}</p>
                <p className="text-[11px] text-slate-500">Lab Referrals</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Register New Clinic Branch">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Clinic Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Northside Family & Diagnostic Clinic"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Branch Code *</label>
              <input
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="MC-NS"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">City *</label>
              <input
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Address *</label>
              <input
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Branch Manager *</label>
              <input
                required
                value={form.manager}
                onChange={(e) => setForm({ ...form, manager: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Phone *</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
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
              Create Branch
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
