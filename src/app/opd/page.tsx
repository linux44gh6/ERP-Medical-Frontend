"use client";

import React, { useState } from "react";
import { Activity, ClipboardPlus, FlaskConical, Pill, Plus, Stethoscope } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader, StatCard } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

export default function OpdPage() {
  const { opdVisits, patients, doctors, addOpdVisit } = useErp();
  const [selectedId, setSelectedId] = useState(opdVisits[0]?.id || "");
  const [newVisitOpen, setNewVisitOpen] = useState(false);

  const [form, setForm] = useState({
    patientId: patients[0]?.id || "",
    doctorId: doctors[0]?.id || "",
    bp: "120/80 mmHg",
    pulse: "74 bpm",
    temp: "98.6 °F",
    spo2: "99%",
    weight: "70 kg",
    chiefComplaint: "",
    diagnosis: "",
    clinicalNotes: "",
    medicine: "",
    dosage: "1 Tablet",
    frequency: "Twice daily",
    duration: "7 days",
    labRequest: "",
    followUpDate: "2026-12-22",
  });

  const activeVisit = opdVisits.find((v) => v.id === selectedId) || opdVisits[0];

  const handleCreateVisit = (e: React.FormEvent) => {
    e.preventDefault();
    const pt = patients.find((p) => p.id === form.patientId);
    const doc = doctors.find((d) => d.id === form.doctorId);
    if (!pt || !doc) return;
    addOpdVisit({
      patientId: pt.id,
      patientName: pt.fullName,
      doctorId: doc.id,
      doctorName: doc.name,
      department: doc.department,
      visitDate: new Date().toISOString().slice(0, 10),
      tokenNo: `T-0${opdVisits.length + 14}`,
      vitals: { bp: form.bp, pulse: form.pulse, temp: form.temp, spo2: form.spo2, weight: form.weight },
      chiefComplaint: form.chiefComplaint,
      diagnosis: form.diagnosis,
      clinicalNotes: form.clinicalNotes,
      prescriptions: form.medicine
        ? [{ medicine: form.medicine, dosage: form.dosage, frequency: form.frequency, duration: form.duration }]
        : [],
      labRequests: form.labRequest ? [form.labRequest] : [],
      followUpDate: form.followUpDate,
      status: "In Consultation",
    });
    setNewVisitOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="OPD Management"
        subtitle="Outpatient check-in queue, vital signs triage, clinical consultation notes, e-prescriptions, and lab referrals"
        actions={
          <button
            onClick={() => setNewVisitOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#0C8272]"
          >
            <Plus className="h-4 w-4" />
            New OPD Check-In
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Today's OPD Queue" value={opdVisits.length} icon={Stethoscope} accent="teal" />
        <StatCard
          label="In Consultation"
          value={opdVisits.filter((v) => v.status === "In Consultation").length}
          icon={Activity}
          accent="sky"
        />
        <StatCard
          label="Completed Visits"
          value={opdVisits.filter((v) => v.status === "Completed").length}
          icon={ClipboardPlus}
          accent="emerald"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Queue List */}
        <Card className="h-fit">
          <CardHeader title="Live OPD Token Queue" subtitle="Select a patient to open clinical workbench" />
          <div className="divide-y divide-slate-100">
            {opdVisits.map((v) => (
              <button
                key={v.id}
                onClick={() => setSelectedId(v.id)}
                className={`flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors ${
                  activeVisit?.id === v.id ? "bg-[#E6F7F4]/70" : "hover:bg-slate-50"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="navy">{v.tokenNo}</Badge>
                    <p className="text-xs font-bold text-slate-900">{v.patientName}</p>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {v.doctorName} · {v.department}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-600 line-clamp-1">{v.chiefComplaint}</p>
                </div>
                <StatusBadge status={v.status} />
              </button>
            ))}
          </div>
        </Card>

        {/* Active Consultation Workbench */}
        {activeVisit && (
          <div className="space-y-5 lg:col-span-2">
            <Card>
              <CardHeader
                title={`${activeVisit.patientName} — ${activeVisit.tokenNo}`}
                subtitle={`${activeVisit.doctorName} · ${activeVisit.department} · Visit Date: ${activeVisit.visitDate}`}
                action={<StatusBadge status={activeVisit.status} />}
              />
              <CardBody className="space-y-5">
                {/* Vitals Bar */}
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Recorded Vital Signs
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {[
                      { k: "Blood Pressure", v: activeVisit.vitals.bp },
                      { k: "Pulse Rate", v: activeVisit.vitals.pulse },
                      { k: "Temperature", v: activeVisit.vitals.temp },
                      { k: "SpO2", v: activeVisit.vitals.spo2 },
                      { k: "Weight", v: activeVisit.vitals.weight },
                    ].map((item) => (
                      <div key={item.k} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <p className="text-[10px] font-medium text-slate-500">{item.k}</p>
                        <p className="mt-1 text-xs font-bold text-[#142D4E]">{item.v}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Clinical Assessment */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-100 p-4">
                    <p className="text-[11px] font-semibold uppercase text-slate-400">Chief Complaint</p>
                    <p className="mt-1 text-xs font-medium text-slate-900">{activeVisit.chiefComplaint}</p>
                  </div>
                  <div className="rounded-xl border border-teal-100 bg-[#E6F7F4]/40 p-4">
                    <p className="text-[11px] font-semibold uppercase text-[#0C8272]">Provisional Diagnosis</p>
                    <p className="mt-1 text-xs font-bold text-[#142D4E]">{activeVisit.diagnosis}</p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-100 p-4">
                  <p className="text-[11px] font-semibold uppercase text-slate-400">Doctor&apos;s Clinical Notes</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">{activeVisit.clinicalNotes}</p>
                </div>

                {/* Prescriptions */}
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                    <Pill className="h-4 w-4 text-[#0F9D8A]" />
                    e-Prescription Orders
                  </p>
                  <div className="space-y-2">
                    {activeVisit.prescriptions.map((rx, idx) => (
                      <div
                        key={idx}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-xs"
                      >
                        <span className="font-semibold text-slate-900">{rx.medicine}</span>
                        <span className="text-slate-600">
                          {rx.dosage} · {rx.frequency} · <strong>{rx.duration}</strong>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Lab Requests & Follow-up */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
                  <div>
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                      <FlaskConical className="h-4 w-4 text-[#0F9D8A]" />
                      Diagnostic Test Requests
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {activeVisit.labRequests.length === 0 ? (
                        <span className="text-xs text-slate-400">None ordered</span>
                      ) : (
                        activeVisit.labRequests.map((lab) => (
                          <Badge key={lab} variant="teal">
                            {lab}
                          </Badge>
                        ))
                      )}
                    </div>
                  </div>
                  {activeVisit.followUpDate && (
                    <div className="rounded-xl bg-[#EAF0F7] px-3.5 py-2 text-xs">
                      <span className="text-slate-500">Follow-up: </span>
                      <strong className="text-[#142D4E]">{activeVisit.followUpDate}</strong>
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>
          </div>
        )}
      </div>

      {/* New OPD Visit Modal */}
      <Modal
        open={newVisitOpen}
        onClose={() => setNewVisitOpen(false)}
        title="New OPD Check-In & Consultation"
        size="xl"
      >
        <form onSubmit={handleCreateVisit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Patient</label>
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
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Doctor</label>
              <select
                value={form.doctorId}
                onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.department})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {(["bp", "pulse", "temp", "spo2", "weight"] as const).map((k) => (
              <div key={k}>
                <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">{k}</label>
                <input
                  value={form[k]}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Chief Complaint *</label>
              <input
                required
                value={form.chiefComplaint}
                onChange={(e) => setForm({ ...form, chiefComplaint: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Diagnosis *</label>
              <input
                required
                value={form.diagnosis}
                onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Clinical Notes</label>
            <textarea
              rows={2}
              value={form.clinicalNotes}
              onChange={(e) => setForm({ ...form, clinicalNotes: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Prescription Medicine</label>
              <input
                value={form.medicine}
                onChange={(e) => setForm({ ...form, medicine: e.target.value })}
                placeholder="e.g. Amoxicillin 500mg"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Lab Test Request</label>
              <input
                value={form.labRequest}
                onChange={(e) => setForm({ ...form, labRequest: e.target.value })}
                placeholder="e.g. Complete Blood Count"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Follow-Up Date</label>
              <input
                type="date"
                value={form.followUpDate}
                onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setNewVisitOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0F9D8A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0C8272]"
            >
              Save Consultation
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
