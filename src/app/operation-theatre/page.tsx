"use client";

import React, { useState } from "react";
import { CalendarClock, CheckCircle2, Plus, Scissors } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, StatCard } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { OtSchedule } from "@/types/erp";

const OT_STATUSES: OtSchedule["status"][] = ["Scheduled", "In Progress", "Completed", "Postponed"];

export default function OperationTheatrePage() {
  const { otSchedules, patients, doctors, addOtSchedule, updateOtStatus } = useErp();
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    otRoom: "OT-1 (Cardiac Suite)",
    patientId: patients[0]?.id || "",
    procedure: "",
    leadSurgeon: doctors[0]?.name || "",
    anesthetist: "Dr. Owen Grant",
    date: "2026-12-09",
    startTime: "10:00 AM",
    duration: "2h 00m",
  });

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const pt = patients.find((p) => p.id === form.patientId);
    if (!pt) return;
    addOtSchedule({
      ...form,
      patientName: pt.fullName,
      status: "Scheduled",
    });
    setModalOpen(false);
    setForm((prev) => ({ ...prev, procedure: "" }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operation Theatre Management"
        subtitle="Surgical suite scheduling, lead surgeon & anesthesia rosters, and live procedure telemetry"
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0B7D6E]"
          >
            <Plus className="h-4 w-4" />
            Schedule Surgery
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Scheduled Procedures" value={otSchedules.length} icon={Scissors} accent="navy" />
        <StatCard label="In Progress Now" value={otSchedules.filter((s) => s.status === "In Progress").length} icon={CalendarClock} accent="amber" />
        <StatCard label="Completed" value={otSchedules.filter((s) => s.status === "Completed").length} icon={CheckCircle2} accent="teal" />
      </div>

      <Card>
        <div className="smooth-scroll overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">OT Suite</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Procedure</th>
                <th className="px-4 py-3">Surgical Team</th>
                <th className="px-4 py-3">Schedule</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {otSchedules.map((ot) => (
                <tr key={ot.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5">
                    <Badge variant="navy">{ot.otRoom}</Badge>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-slate-900">
                    {ot.patientName} <span className="font-mono text-[11px] text-slate-400">({ot.patientId})</span>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-slate-800">{ot.procedure}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-800">{ot.leadSurgeon}</p>
                    <p className="text-[11px] text-slate-500">Anesth: {ot.anesthetist}</p>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">
                    {ot.date} · {ot.startTime} ({ot.duration})
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={ot.status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      value={ot.status}
                      onChange={(e) => updateOtStatus(ot.id, e.target.value as OtSchedule["status"])}
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs focus:border-[#0F9D8A] focus:outline-none"
                    >
                      {OT_STATUSES.map((s) => (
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Schedule Surgical Procedure">
        <form onSubmit={handleSchedule} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">OT Suite</label>
              <select
                value={form.otRoom}
                onChange={(e) => setForm({ ...form, otRoom: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                <option>OT-1 (Cardiac Suite)</option>
                <option>OT-2 (Ortho Suite)</option>
                <option>OT-3 (General)</option>
                <option>OT-4 (Neuro &amp; Spine)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Patient *</label>
              <select
                value={form.patientId}
                onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.id})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Surgical Procedure *</label>
              <input
                required
                value={form.procedure}
                onChange={(e) => setForm({ ...form, procedure: e.target.value })}
                placeholder="e.g. Laparoscopic Appendectomy"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Lead Surgeon</label>
              <select
                value={form.leadSurgeon}
                onChange={(e) => setForm({ ...form, leadSurgeon: e.target.value })}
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
              <label className="mb-1 block text-xs font-semibold text-slate-700">Anesthetist</label>
              <input
                value={form.anesthetist}
                onChange={(e) => setForm({ ...form, anesthetist: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Date *</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Start Time &amp; Duration</label>
              <input
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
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
              className="rounded-lg bg-[#0F9D8A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0B7D6E]"
            >
              Confirm OT Slot
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
