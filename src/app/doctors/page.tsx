"use client";

import React, { useState } from "react";
import { Award, Calendar, Mail, MessageSquare, Phone, PhoneCall, Plus, Star, Stethoscope, UserRoundCheck, Users } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, StatCard } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Doctor } from "@/types/erp";
import { formatCurrency } from "@/lib/utils";

export default function DoctorsPage() {
  const { doctors, clinics, addDoctor, initiateCall, openSmsModal } = useErp();
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const [form, setForm] = useState({
    name: "",
    specialization: "",
    department: "Cardiology",
    qualifications: "MD",
    experienceYears: 8,
    consultationFee: 150,
    phone: "",
    email: "",
    availability: "Available" as Doctor["availability"],
    schedule: "Mon–Fri · 09:00 AM – 04:00 PM",
    branch: clinics[0]?.name || "MedCore Flagship Hospital",
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addDoctor(form);
    setAddOpen(false);
    setForm({
      name: "",
      specialization: "",
      department: "Cardiology",
      qualifications: "MD",
      experienceYears: 8,
      consultationFee: 150,
      phone: "",
      email: "",
      availability: "Available",
      schedule: "Mon–Fri · 09:00 AM – 04:00 PM",
      branch: clinics[0]?.name || "MedCore Flagship Hospital",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Doctor Management"
        subtitle="Specialist directory, consultation schedules, department assignments, fee structures, and clinical performance"
        actions={
          <button
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0C8272]"
          >
            <Plus className="h-4 w-4" />
            Add New Doctor
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Physicians" value={doctors.length} icon={UserRoundCheck} accent="navy" />
        <StatCard label="Available Now" value={doctors.filter((d) => d.availability === "Available").length} icon={Stethoscope} accent="teal" />
        <StatCard label="Active Patient Load" value={doctors.reduce((s, d) => s + d.assignedPatients, 0)} icon={Users} accent="sky" />
        <StatCard label="Avg Patient Rating" value="4.88 / 5" icon={Star} accent="amber" />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {doctors.map((doc) => (
          <Card key={doc.id} className="flex flex-col justify-between p-5 transition-shadow hover:shadow-md">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#142D4E] text-sm font-bold text-white">
                    {doc.name
                      .replace("Dr. ", "")
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#142D4E]">{doc.name}</h3>
                    <p className="text-xs font-medium text-[#0F9D8A]">{doc.specialization}</p>
                    <p className="text-[11px] text-slate-500">{doc.qualifications}</p>
                  </div>
                </div>
                <StatusBadge status={doc.availability} />
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                <p className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {doc.schedule}
                </p>
                <p className="flex items-center gap-2">
                  <Award className="h-3.5 w-3.5 text-slate-400" />
                  {doc.experienceYears} years exp · {doc.department}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
              <div>
                <p className="text-[10px] uppercase text-slate-400">Consult Fee</p>
                <p className="text-sm font-bold text-slate-900">{formatCurrency(doc.consultationFee)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="warning">★ {doc.rating}</Badge>
                <button
                  onClick={() =>
                    initiateCall({
                      calleeName: doc.name,
                      calleeType: "Doctor",
                      phoneNumber: doc.phone,
                      calleeSubtitle: `${doc.department} · ${doc.specialization}`,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-[#E6F7F4] px-2.5 py-1.5 text-xs font-semibold text-[#0B7D6E] hover:bg-[#0F9D8A] hover:text-white"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  Call
                </button>
                <button
                  onClick={() =>
                    openSmsModal({
                      recipientName: doc.name,
                      recipientType: "Doctor",
                      phoneNumber: doc.phone,
                      subtitle: `${doc.department} · ${doc.specialization}`,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-[#EAF0F7] px-2.5 py-1.5 text-xs font-semibold text-[#142D4E] hover:bg-[#142D4E] hover:text-white"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  SMS
                </button>
                <button
                  onClick={() => setSelectedDoctor(doc)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#142D4E] hover:border-[#0F9D8A] hover:text-[#0F9D8A]"
                >
                  View Profile
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Doctor Profile Modal */}
      <Modal
        open={Boolean(selectedDoctor)}
        onClose={() => setSelectedDoctor(null)}
        title={selectedDoctor?.name || ""}
        subtitle={`${selectedDoctor?.specialization} · ${selectedDoctor?.department}`}
        size="lg"
      >
        {selectedDoctor && (
          <div className="space-y-5 text-xs">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">Experience</p>
                <p className="mt-1 text-base font-bold text-[#142D4E]">{selectedDoctor.experienceYears} yrs</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">Assigned Patients</p>
                <p className="mt-1 text-base font-bold text-[#142D4E]">{selectedDoctor.assignedPatients}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">Consultations</p>
                <p className="mt-1 text-base font-bold text-[#0F9D8A]">{selectedDoctor.completedConsultations}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">Consultation Fee</p>
                <p className="mt-1 text-base font-bold text-[#142D4E]">{formatCurrency(selectedDoctor.consultationFee)}</p>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-100 p-4">
              <p>
                <strong className="text-slate-800">Qualifications:</strong> {selectedDoctor.qualifications}
              </p>
              <p>
                <strong className="text-slate-800">Primary Branch:</strong> {selectedDoctor.branch}
              </p>
              <p>
                <strong className="text-slate-800">Schedule:</strong> {selectedDoctor.schedule}
              </p>
              <p className="flex items-center gap-4 pt-1">
                <span className="inline-flex items-center gap-1 text-slate-600">
                  <Phone className="h-3.5 w-3.5 text-[#0F9D8A]" />
                  {selectedDoctor.phone}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-600">
                  <Mail className="h-3.5 w-3.5 text-[#0F9D8A]" />
                  {selectedDoctor.email}
                </span>
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Doctor Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add New Physician" size="lg">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Dr. Samuel Vance"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Department *</label>
              <input
                required
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Specialization *</label>
              <input
                required
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Qualifications *</label>
              <input
                required
                value={form.qualifications}
                onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Experience (Years)</label>
              <input
                type="number"
                value={form.experienceYears}
                onChange={(e) => setForm({ ...form, experienceYears: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Consultation Fee ($)</label>
              <input
                type="number"
                value={form.consultationFee}
                onChange={(e) => setForm({ ...form, consultationFee: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0F9D8A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0C8272]"
            >
              Add Doctor
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
