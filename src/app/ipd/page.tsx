"use client";

import React, { useEffect, useState } from "react";
import { Activity, Baby, BedDouble, CheckCircle2, ClipboardList, HeartPulse, LogOut, Plus } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader, StatCard } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { IpdAdmission } from "@/types/erp";

export default function IpdPage() {
  const { ipdAdmissions, beds, patients, doctors, admitPatient, dischargePatient } = useErp();

  const [selectedId, setSelectedId] = useState(ipdAdmissions[0]?.id || "");
  const [admitOpen, setAdmitOpen] = useState(false);
  const [dischargeTarget, setDischargeTarget] = useState<IpdAdmission | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("action") === "new") {
      setAdmitOpen(true);
    }
  }, []);

  const availableBeds = beds.filter((b) => b.status === "Available");
  const activeAdmissions = ipdAdmissions.filter((a) => a.status === "Admitted");
  const selected = ipdAdmissions.find((a) => a.id === selectedId) || ipdAdmissions[0];

  const [form, setForm] = useState({
    patientId: patients[1]?.id || patients[0]?.id || "",
    bedId: availableBeds[0]?.id || "",
    admittingDoctor: doctors[0]?.name || "",
    diagnosis: "",
    condition: "Stable" as IpdAdmission["condition"],
    expectedDischarge: "2026-12-14",
    bp: "120/80 mmHg",
    pulse: "78 bpm",
    spo2: "98%",
    weight: "65 kg",
    isPregnant: false,
    fetalHeartRate: "",
  });

  const handleAdmit = (e: React.FormEvent) => {
    e.preventDefault();
    admitPatient({
      patientId: form.patientId,
      bedId: form.bedId,
      admittingDoctor: form.admittingDoctor,
      diagnosis: form.diagnosis,
      condition: form.condition,
      expectedDischarge: form.expectedDischarge,
      admissionVitals: {
        bp: form.bp.trim(),
        pulse: form.pulse.trim(),
        spo2: form.spo2.trim(),
        weight: form.weight.trim(),
        isPregnant: form.isPregnant,
        fetalHeartRate: form.isPregnant ? form.fetalHeartRate.trim() : undefined,
      },
    });
    setAdmitOpen(false);
    setForm((prev) => ({
      ...prev,
      diagnosis: "",
      isPregnant: false,
      fetalHeartRate: "",
    }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="IPD / Indoor Management"
        subtitle="Inpatient admissions, admission vitals & obstetric monitoring, ward & bed allocation, progress notes, and discharge workflow"
        actions={
          <button
            onClick={() => {
              if (availableBeds[0]) setForm((f) => ({ ...f, bedId: availableBeds[0].id }));
              setAdmitOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#0B7D6E]"
          >
            <Plus className="h-4 w-4" />
            Admit Patient &amp; Allocate Bed
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active IPD Admissions" value={activeAdmissions.length} icon={BedDouble} accent="navy" />
        <StatCard label="Available Beds" value={availableBeds.length} subtext={`Out of ${beds.length} total`} icon={CheckCircle2} accent="teal" />
        <StatCard
          label="Critical Condition"
          value={activeAdmissions.filter((a) => a.condition === "Critical").length}
          icon={HeartPulse}
          accent="rose"
        />
        <StatCard
          label="Discharged (Recent)"
          value={ipdAdmissions.filter((a) => a.status === "Discharged").length}
          icon={ClipboardList}
          accent="emerald"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Active Admissions List */}
        <Card className="h-fit">
          <CardHeader title="Admitted Patients" subtitle="Click to inspect chart, vitals, progress & nursing logs" />
          <div className="divide-y divide-slate-100">
            {ipdAdmissions.map((adm) => (
              <button
                key={adm.id}
                onClick={() => setSelectedId(adm.id)}
                className={`flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors ${
                  selected?.id === adm.id ? "bg-[#E6F7F4]/70" : "hover:bg-slate-50"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="navy">{adm.bedNumber}</Badge>
                    <p className="text-xs font-bold text-slate-900">{adm.patientName}</p>
                    {adm.admissionVitals?.isPregnant && (
                      <Badge variant="purple">Pregnant</Badge>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {adm.wardName} · {adm.admittingDoctor}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-600 line-clamp-1">{adm.diagnosis}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={adm.status} />
                  <StatusBadge status={adm.condition} />
                </div>
              </button>
            ))}
          </div>
        </Card>

        {/* Detailed Inpatient Chart */}
        {selected && (
          <div className="space-y-5 xl:col-span-2">
            <Card>
              <CardHeader
                title={`${selected.patientName} (${selected.bedNumber} · ${selected.wardName})`}
                subtitle={`Admitted ${selected.admissionDate} · Attending: ${selected.admittingDoctor} · Est. Discharge: ${selected.expectedDischarge || "TBD"}`}
                action={
                  selected.status === "Admitted" ? (
                    <button
                      onClick={() => setDischargeTarget(selected)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-600 hover:text-white"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Discharge Patient
                    </button>
                  ) : (
                    <StatusBadge status="Discharged" />
                  )
                }
              />
              <CardBody className="space-y-5">
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                  <p className="text-[11px] font-semibold uppercase text-slate-400">Primary Admission Diagnosis</p>
                  <p className="mt-1 text-sm font-bold text-[#142D4E]">{selected.diagnosis}</p>
                </div>

                {/* Admission Vital Signs */}
                {selected.admissionVitals && (
                  <div>
                    <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <Activity className="h-3.5 w-3.5 text-[#0F9D8A]" />
                      Admission Vital Signs
                    </h4>
                    <div
                      className={`grid grid-cols-2 gap-3 ${
                        selected.admissionVitals.isPregnant ? "sm:grid-cols-5" : "sm:grid-cols-4"
                      }`}
                    >
                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <p className="text-[10px] font-medium uppercase text-slate-500">Blood Pressure</p>
                        <p className="mt-1 text-xs font-bold text-[#142D4E]">{selected.admissionVitals.bp}</p>
                      </div>
                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <p className="text-[10px] font-medium uppercase text-slate-500">Pulse Rate</p>
                        <p className="mt-1 text-xs font-bold text-[#142D4E]">{selected.admissionVitals.pulse}</p>
                      </div>
                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <p className="text-[10px] font-medium uppercase text-slate-500">Oxygen Sat (SpO2)</p>
                        <p className="mt-1 text-xs font-bold text-[#0B7D6E]">{selected.admissionVitals.spo2}</p>
                      </div>
                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <p className="text-[10px] font-medium uppercase text-slate-500">Weight</p>
                        <p className="mt-1 text-xs font-bold text-[#142D4E]">{selected.admissionVitals.weight}</p>
                      </div>
                      {selected.admissionVitals.isPregnant && (
                        <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-3">
                          <p className="flex items-center gap-1 text-[10px] font-semibold uppercase text-violet-700">
                            <Baby className="h-3 w-3" />
                            Baby&apos;s Heartbeat
                          </p>
                          <p className="mt-1 text-xs font-bold text-violet-900">
                            {selected.admissionVitals.fetalHeartRate || "Recorded"}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Daily Progress Notes */}
                <div>
                  <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Daily Doctor Progress Notes
                  </h4>
                  <div className="space-y-2.5">
                    {selected.dailyNotes.map((n, i) => (
                      <div key={i} className="rounded-xl border border-slate-200/80 p-3.5">
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span className="font-semibold text-slate-800">{n.author}</span>
                          <span>{n.date}</span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{n.note}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Nursing & Medication Administration Records */}
                <div>
                  <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Nursing Care &amp; Medication Administration (MAR)
                  </h4>
                  {selected.nursingRecords.length === 0 ? (
                    <p className="text-xs text-slate-400">No nursing shift records logged yet.</p>
                  ) : (
                    <div className="smooth-scroll overflow-x-auto rounded-xl border border-slate-200/80">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                          <tr>
                            <th className="px-3.5 py-2.5">Time</th>
                            <th className="px-3.5 py-2.5">Nurse</th>
                            <th className="px-3.5 py-2.5">Vitals</th>
                            <th className="px-3.5 py-2.5">Medication Administered</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {selected.nursingRecords.map((r, i) => (
                            <tr key={i}>
                              <td className="px-3.5 py-2.5 font-semibold text-slate-800">{r.time}</td>
                              <td className="px-3.5 py-2.5 text-slate-700">{r.nurse}</td>
                              <td className="px-3.5 py-2.5 text-slate-600">{r.vitals}</td>
                              <td className="px-3.5 py-2.5 font-medium text-[#0B7D6E]">{r.medicationGiven}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>
          </div>
        )}
      </div>

      {/* Admit Patient Modal */}
      <Modal
        open={admitOpen}
        onClose={() => setAdmitOpen(false)}
        title="IPD Admission & Bed Allocation"
        subtitle="Assign ward bed, attending physician, and record initial admission vital signs"
        size="xl"
      >
        <form onSubmit={handleAdmit} className="space-y-5">
          {/* Patient & Ward Details */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Select Patient *</label>
              <select
                value={form.patientId}
                onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.id}) · {p.gender}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Available Ward &amp; Bed *</label>
              <select
                required
                value={form.bedId}
                onChange={(e) => setForm({ ...form, bedId: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              >
                {availableBeds.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bedNumber} — {b.wardName} (${b.dailyRate}/day)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Admitting Doctor *</label>
              <select
                value={form.admittingDoctor}
                onChange={(e) => setForm({ ...form, admittingDoctor: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name} ({d.department})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Patient Condition</label>
              <select
                value={form.condition}
                onChange={(e) => setForm({ ...form, condition: e.target.value as IpdAdmission["condition"] })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              >
                <option>Stable</option>
                <option>Observation</option>
                <option>Improving</option>
                <option>Critical</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Admitting Diagnosis *</label>
              <input
                required
                value={form.diagnosis}
                onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
                placeholder="e.g. Community-Acquired Pneumonia / Obstetric Care"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Expected Discharge Date</label>
              <input
                type="date"
                value={form.expectedDischarge}
                onChange={(e) => setForm({ ...form, expectedDischarge: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
          </div>

          {/* Admission Vital Signs Section */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#142D4E]">
                <Activity className="h-4 w-4 text-[#0F9D8A]" />
                Admission Vital Signs
              </p>
              <span className="text-[11px] text-slate-500">Recorded at admission triage</span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Blood Pressure (BP) *
                </label>
                <input
                  required
                  value={form.bp}
                  onChange={(e) => setForm({ ...form, bp: e.target.value })}
                  placeholder="120/80 mmHg"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Pulse Rate *
                </label>
                <input
                  required
                  value={form.pulse}
                  onChange={(e) => setForm({ ...form, pulse: e.target.value })}
                  placeholder="78 bpm"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Oxygen Saturation (SpO2) *
                </label>
                <input
                  required
                  value={form.spo2}
                  onChange={(e) => setForm({ ...form, spo2: e.target.value })}
                  placeholder="98%"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Weight *
                </label>
                <input
                  required
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: e.target.value })}
                  placeholder="65 kg"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
                />
              </div>
            </div>

            {/* Pregnancy Check & Conditional Baby's Heartbeat (Fetal Heart Rate) */}
            <div className="border-t border-slate-200/80 pt-3">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#142D4E]">
                <input
                  type="checkbox"
                  checked={form.isPregnant}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      isPregnant: e.target.checked,
                      fetalHeartRate: e.target.checked ? form.fetalHeartRate || "142 bpm" : "",
                    })
                  }
                  className="h-4 w-4 rounded accent-[#0F9D8A]"
                />
                <Baby className="h-4 w-4 text-violet-600" />
                <span>Patient is Pregnant (Record Baby&apos;s Heartbeat / Fetal Heart Rate)</span>
              </label>

              {form.isPregnant && (
                <div className="mt-3 rounded-xl border border-violet-200 bg-violet-50/70 p-3.5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-center">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-violet-900">
                        Baby&apos;s Heartbeat (Fetal Heart Rate — FHR) *
                      </label>
                      <input
                        required={form.isPregnant}
                        value={form.fetalHeartRate}
                        onChange={(e) => setForm({ ...form, fetalHeartRate: e.target.value })}
                        placeholder="e.g., 142 bpm"
                        className="w-full rounded-lg border border-violet-300 bg-white px-3 py-2 text-xs font-semibold text-violet-950 focus:border-violet-500 focus:outline-none"
                      />
                    </div>
                    <p className="text-[11px] text-violet-700">
                      Normal fetal heart rate range is <strong>110 – 160 bpm</strong>. Values outside this
                      range should be flagged for immediate obstetric review.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setAdmitOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0F9D8A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0B7D6E]"
            >
              Confirm Admission
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(dischargeTarget)}
        onClose={() => setDischargeTarget(null)}
        onConfirm={() => {
          if (dischargeTarget) dischargePatient(dischargeTarget.id);
        }}
        title="Confirm Patient Discharge"
        description={`Discharge ${dischargeTarget?.patientName} from ${dischargeTarget?.bedNumber} (${dischargeTarget?.wardName})? This will immediately release the bed back to Available status.`}
        confirmLabel="Confirm Discharge"
        danger
      />
    </div>
  );
}
