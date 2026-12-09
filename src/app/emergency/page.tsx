"use client";

import React, { useState } from "react";
import { Activity, AlertTriangle, Clock, Plus, Siren } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, StatCard } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { EmergencyCase } from "@/types/erp";

const ER_STATUSES: EmergencyCase["status"][] = [
  "Triage",
  "In Treatment",
  "Stabilized",
  "Admitted to ICU",
  "Discharged",
];

export default function EmergencyPage() {
  const { emergencyCases, doctors, addEmergencyCase, updateEmergencyStatus } = useErp();
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    patientName: "",
    age: 40,
    gender: "Male" as EmergencyCase["gender"],
    triageLevel: "Urgent (Orange)" as EmergencyCase["triageLevel"],
    chiefComplaint: "",
    assignedDoctor: doctors[0]?.name || "Dr. Julian Thorne",
    bay: "ER Bay 2",
  });

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    addEmergencyCase({ ...form, status: "Triage" });
    setModalOpen(false);
    setForm({
      patientName: "",
      age: 40,
      gender: "Male",
      triageLevel: "Urgent (Orange)",
      chiefComplaint: "",
      assignedDoctor: doctors[0]?.name || "Dr. Julian Thorne",
      bay: "ER Bay 2",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Emergency & Trauma Management"
        subtitle="Real-time ER triage board, trauma bay allocation, and rapid escalation to ICU or Operation Theatre"
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-rose-700"
          >
            <Plus className="h-4 w-4" />
            Log Emergency Arrival
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active ER Cases"
          value={emergencyCases.filter((e) => e.status !== "Discharged").length}
          icon={Siren}
          accent="rose"
        />
        <StatCard
          label="Critical (Red Triage)"
          value={emergencyCases.filter((e) => e.triageLevel.includes("Red") && e.status !== "Discharged").length}
          icon={AlertTriangle}
          accent="rose"
        />
        <StatCard label="Avg Door-to-Doctor" value="6.4 min" trend="-18%" icon={Clock} accent="teal" />
        <StatCard
          label="Available ER Bays"
          value={`${Math.max(0, 10 - emergencyCases.filter((e) => e.status !== "Discharged").length)} / 10`}
          icon={Activity}
          accent="navy"
        />
      </div>

      <Card>
        <div className="smooth-scroll overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Case ID</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Arrival</th>
                <th className="px-4 py-3">Triage Level</th>
                <th className="px-4 py-3">Chief Complaint</th>
                <th className="px-4 py-3">Bay &amp; Physician</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Disposition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {emergencyCases.map((er) => (
                <tr key={er.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5 font-mono font-semibold text-[#142D4E]">{er.id}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900">{er.patientName}</p>
                    <p className="text-[11px] text-slate-500">
                      {er.gender}, {er.age} yrs
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-slate-700">{er.arrivalTime}</td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={er.triageLevel} />
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">{er.chiefComplaint}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900">{er.bay}</p>
                    <p className="text-[11px] text-slate-500">{er.assignedDoctor}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={er.status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      value={er.status}
                      onChange={(e) => updateEmergencyStatus(er.id, e.target.value as EmergencyCase["status"])}
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs focus:border-[#0F9D8A] focus:outline-none"
                    >
                      {ER_STATUSES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Log Emergency Triage Arrival">
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Patient Name *</label>
              <input
                required
                value={form.patientName}
                onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                placeholder="Full name or John/Jane Doe"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Age *</label>
                <input
                  type="number"
                  required
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value as EmergencyCase["gender"] })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                >
                  <option>Male</option>
                  <option>Female</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Triage Acuity *</label>
              <select
                value={form.triageLevel}
                onChange={(e) => setForm({ ...form, triageLevel: e.target.value as EmergencyCase["triageLevel"] })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                <option>Critical (Red)</option>
                <option>Urgent (Orange)</option>
                <option>Moderate (Yellow)</option>
                <option>Non-Urgent (Green)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Assigned Trauma / ER Bay</label>
              <select
                value={form.bay}
                onChange={(e) => setForm({ ...form, bay: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                <option>Trauma Bay 1</option>
                <option>Trauma Bay 2</option>
                <option>ER Bay 2</option>
                <option>ER Bay 4</option>
                <option>ER Bay 6</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Attending Emergency Physician</label>
              <select
                value={form.assignedDoctor}
                onChange={(e) => setForm({ ...form, assignedDoctor: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name} ({d.department})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Chief Complaint *</label>
              <textarea
                rows={2}
                required
                value={form.chiefComplaint}
                onChange={(e) => setForm({ ...form, chiefComplaint: e.target.value })}
                placeholder="Presenting symptoms, vitals, trauma mechanism..."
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
              className="rounded-lg bg-rose-600 px-5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Admit to ER Board
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
