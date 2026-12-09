"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, HeartPulse, MessageSquare, Phone, PhoneCall, UserPlus, Users } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/Card";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Patient } from "@/types/erp";
import { formatCurrency } from "@/lib/utils";

export default function PatientsPage() {
  const router = useRouter();
  const { patients, addPatient, initiateCall, openSmsModal } = useErp();

  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    gender: "Male" as Patient["gender"],
    dob: "1990-01-15",
    bloodGroup: "O+" as Patient["bloodGroup"],
    phone: "",
    email: "",
    address: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    guardianName: "",
    guardianRelation: "",
    medicalHistory: "",
    allergies: "",
    insuranceProvider: "",
    insurancePolicyNo: "",
  });

  const filtered = useMemo(() => {
    if (statusFilter === "All") return patients;
    return patients.filter((p) => p.status === statusFilter);
  }, [patients, statusFilter]);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const age = Math.max(0, new Date().getFullYear() - new Date(form.dob).getFullYear());
    addPatient({
      fullName: form.fullName,
      gender: form.gender,
      dob: form.dob,
      age,
      bloodGroup: form.bloodGroup,
      phone: form.phone,
      email: form.email,
      address: form.address,
      emergencyContactName: form.emergencyContactName,
      emergencyContactPhone: form.emergencyContactPhone,
      guardianName: form.guardianName || undefined,
      guardianRelation: form.guardianRelation || undefined,
      medicalHistory: form.medicalHistory
        ? form.medicalHistory.split(",").map((s) => s.trim()).filter(Boolean)
        : [],
      allergies: form.allergies
        ? form.allergies.split(",").map((s) => s.trim()).filter(Boolean)
        : ["None Known"],
      status: "Active",
      insuranceProvider: form.insuranceProvider || undefined,
      insurancePolicyNo: form.insurancePolicyNo || undefined,
    });
    setModalOpen(false);
    setForm({
      fullName: "",
      gender: "Male",
      dob: "1990-01-15",
      bloodGroup: "O+",
      phone: "",
      email: "",
      address: "",
      emergencyContactName: "",
      emergencyContactPhone: "",
      guardianName: "",
      guardianRelation: "",
      medicalHistory: "",
      allergies: "",
      insuranceProvider: "",
      insurancePolicyNo: "",
    });
  };

  const columns: Column<Patient>[] = [
    {
      key: "id",
      header: "Patient ID",
      sortable: true,
      render: (p) => <span className="font-mono text-xs font-semibold text-[#142D4E]">{p.id}</span>,
    },
    {
      key: "fullName",
      header: "Patient Name",
      sortable: true,
      render: (p) => (
        <div>
          <p className="font-semibold text-slate-900">{p.fullName}</p>
          <p className="text-[11px] text-slate-500">
            {p.gender} · {p.age} yrs · DOB {p.dob}
          </p>
        </div>
      ),
    },
    {
      key: "bloodGroup",
      header: "Blood",
      render: (p) => <Badge variant="danger">{p.bloodGroup}</Badge>,
    },
    {
      key: "phone",
      header: "Contact",
      render: (p) => (
        <div>
          <p className="flex items-center gap-1 text-slate-700">
            <Phone className="h-3 w-3 text-slate-400" />
            {p.phone}
          </p>
          <p className="text-[11px] text-slate-500">{p.email}</p>
        </div>
      ),
    },
    {
      key: "allergies",
      header: "Allergies",
      render: (p) => (
        <div className="flex flex-wrap gap-1">
          {p.allergies.slice(0, 2).map((a) => (
            <Badge key={a} variant={a === "None Known" ? "neutral" : "warning"}>
              {a}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: "outstandingBalance",
      header: "Due Balance",
      sortable: true,
      sortValue: (p) => p.outstandingBalance,
      render: (p) => (
        <span className={p.outstandingBalance > 0 ? "font-semibold text-rose-600" : "text-slate-500"}>
          {formatCurrency(p.outstandingBalance)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (p) => <StatusBadge status={p.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      render: (p) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              initiateCall({
                calleeName: p.fullName,
                calleeType: "Patient",
                phoneNumber: p.phone,
                calleeSubtitle: `${p.id} · Blood ${p.bloodGroup}`,
              });
            }}
            title={`Call ${p.fullName}`}
            className="inline-flex items-center gap-1 rounded-lg bg-[#E6F7F4] px-2.5 py-1.5 text-xs font-semibold text-[#0B7D6E] hover:bg-[#0F9D8A] hover:text-white"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            Call
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              openSmsModal({
                recipientName: p.fullName,
                recipientType: "Patient",
                phoneNumber: p.phone,
                subtitle: `${p.id} · Blood ${p.bloodGroup}`,
              });
            }}
            title={`Send SMS to ${p.fullName}`}
            className="inline-flex items-center gap-1 rounded-lg bg-[#EAF0F7] px-2.5 py-1.5 text-xs font-semibold text-[#142D4E] hover:bg-[#142D4E] hover:text-white"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            SMS
          </button>
          <Link
            href={`/patients/${p.id}`}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#142D4E] hover:border-[#0F9D8A] hover:text-[#0F9D8A]"
          >
            <Eye className="h-3.5 w-3.5" />
            View
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patient Management"
        subtitle="Central electronic health registry, patient onboarding, and longitudinal clinical records"
        actions={
          <Link
            href="/patients/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#0C8272]"
          >
            <UserPlus className="h-4 w-4" />
            Register New Patient
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Registered Patients" value={patients.length} trend="+14 this week" icon={Users} accent="teal" />
        <StatCard
          label="Currently Admitted"
          value={patients.filter((p) => p.status === "Admitted" || p.status === "Critical").length}
          subtext="Active IPD & ICU"
          icon={HeartPulse}
          accent="navy"
        />
        <StatCard
          label="Critical Watch"
          value={patients.filter((p) => p.status === "Critical").length}
          subtext="High acuity monitoring"
          icon={HeartPulse}
          accent="rose"
        />
        <StatCard
          label="Insured Patients"
          value={patients.filter((p) => Boolean(p.insuranceProvider)).length}
          subtext="Verified policies"
          icon={Users}
          accent="sky"
        />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        searchPlaceholder="Search by Patient ID, name, phone, email..."
        searchKeys={["id", "fullName", "phone", "email", "bloodGroup"]}
        exportFilename="medcore-patients"
        onRowClick={(p) => router.push(`/patients/${p.id}`)}
        filterSlot={
          <div className="flex items-center gap-1.5">
            {["All", "Active", "Admitted", "Critical", "Discharged"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === st
                    ? "bg-[#142D4E] text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        }
      />

      {/* Register New Patient Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Register New Patient"
        subtitle="Patient ID will be auto-generated upon submission (e.g. PT-2026-XXX)"
        size="xl"
      >
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="e.g. Eleanor Vance"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Gender *</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value as Patient["gender"] })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              >
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Date of Birth *</label>
              <input
                type="date"
                required
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Blood Group *</label>
              <select
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value as Patient["bloodGroup"] })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              >
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                  <option key={bg}>{bg}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Phone Number *</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 (555) 000-0000"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="patient@email.com"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Residential Address *</label>
              <input
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Street, Suite, City, State"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Emergency Contact Name *</label>
              <input
                required
                value={form.emergencyContactName}
                onChange={(e) => setForm({ ...form, emergencyContactName: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Emergency Contact Phone *</label>
              <input
                required
                value={form.emergencyContactPhone}
                onChange={(e) => setForm({ ...form, emergencyContactPhone: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Guardian Name (Optional)</label>
              <input
                value={form.guardianName}
                onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Guardian Relation</label>
              <input
                value={form.guardianRelation}
                onChange={(e) => setForm({ ...form, guardianRelation: e.target.value })}
                placeholder="e.g. Spouse, Parent"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Medical History (comma-separated)
              </label>
              <textarea
                rows={2}
                value={form.medicalHistory}
                onChange={(e) => setForm({ ...form, medicalHistory: e.target.value })}
                placeholder="Hypertension, Type 2 Diabetes..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Known Allergies (comma-separated)
              </label>
              <textarea
                rows={2}
                value={form.allergies}
                onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                placeholder="Penicillin, Latex, Peanuts..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Insurance Provider</label>
              <input
                value={form.insuranceProvider}
                onChange={(e) => setForm({ ...form, insuranceProvider: e.target.value })}
                placeholder="e.g. BlueCross BlueShield"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Policy Number</label>
              <input
                value={form.insurancePolicyNo}
                onChange={(e) => setForm({ ...form, insurancePolicyNo: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0F9D8A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0C8272]"
            >
              Complete Registration
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
