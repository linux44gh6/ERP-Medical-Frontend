"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, UserPlus } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { Nurse } from "@/types/erp";

const WARDS = [
  "ICU Ward A",
  "General Medical Ward",
  "Private Suites Floor 4",
  "Emergency Bay",
  "Pediatric & NICU",
  "Surgical Recovery",
  "Cardiology Telemetry",
];

const CERTIFICATIONS = ["BLS", "ACLS", "PALS", "CCRN", "TNCC", "NRP", "Charge RN"];

export default function AddNursePage() {
  const { nurses, addNurse } = useErp();

  const nextNurseId = useMemo(
    () => `NRS-${String(nurses.length + 1).padStart(2, "0")}`,
    [nurses.length]
  );

  const [name, setName] = useState("");
  const [licenseNo, setLicenseNo] = useState("");
  const [qualification, setQualification] = useState("BSN, RN");
  const [experienceYears, setExperienceYears] = useState(3);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const [ward, setWard] = useState(WARDS[0]);
  const [shift, setShift] = useState<Nurse["shift"]>("Morning");
  const [assignedBeds, setAssignedBeds] = useState(5);
  const [status, setStatus] = useState<Nurse["status"]>("On Duty");
  const [selectedCerts, setSelectedCerts] = useState<string[]>(["BLS", "ACLS"]);

  const [createdNurse, setCreatedNurse] = useState<Nurse | null>(null);

  const toggleCert = (cert: string) => {
    setSelectedCerts((prev) =>
      prev.includes(cert) ? prev.filter((c) => c !== cert) : [...prev, cert]
    );
  };

  const handleReset = () => {
    setName("");
    setLicenseNo("");
    setQualification("BSN, RN");
    setExperienceYears(3);
    setPhone("");
    setEmail("");
    setWard(WARDS[0]);
    setShift("Morning");
    setAssignedBeds(5);
    setStatus("On Duty");
    setSelectedCerts(["BLS", "ACLS"]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const added = addNurse({
      name: name.trim(),
      licenseNo: licenseNo.trim() || `RN-MA-${Math.floor(70000 + Math.random() * 29000)}`,
      email: email.trim() || undefined,
      qualification: qualification.trim(),
      experienceYears: Number(experienceYears),
      phone: phone.trim(),
      ward,
      shift,
      assignedBeds: Number(assignedBeds),
      status,
      certifications: selectedCerts,
    });
    setCreatedNurse(added);
    handleReset();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="-m-4 sm:-m-6 flex min-h-full flex-col bg-[#F6F8FB]">
      {/* Contextual Top Bar */}
      <div className="sticky top-16 z-10 flex h-14 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
        <Link
          href="/nurses"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-[#142D4E]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Nurse Management &amp; Roster</span>
        </Link>

        <span className="rounded-full bg-[#E6F7F4] px-3 py-1 font-mono text-xs font-semibold text-[#0B7D6E] tabular-nums ring-1 ring-[#0F9D8A]/20">
          ID: {nextNurseId}
        </span>
      </div>

      {/* Main Form Container */}
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-4 sm:p-6">
        {createdNurse && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-600/30 bg-emerald-50 p-4 text-emerald-800"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              <span className="text-sm font-medium">
                <strong>{createdNurse.name}</strong> ({createdNurse.id}) added to {createdNurse.ward} and initialized on the weekly shift roster.
              </span>
            </div>
            <Link href="/nurses" className="text-xs font-semibold underline hover:opacity-80">
              View Shift Roster →
            </Link>
          </div>
        )}

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#142D4E]">Add New Nurse</h1>
          <p className="mt-1 text-sm text-slate-500">
            Register nursing staff credentials, ward allocation, and default shift to automatically enroll them in the weekly duty roster.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* Section 1: Identity & Nursing Credentials */}
          <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <header className="border-b border-slate-200 pb-3">
              <h2 className="text-base font-semibold text-[#142D4E]">
                1. Identity &amp; Nursing Credentials
              </h2>
            </header>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Nurse ID (Auto-generated)</span>
                <input
                  type="text"
                  value={nextNurseId}
                  readOnly
                  className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-sm text-slate-600 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Full Name *</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Nadia Rahman, RN"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F9D8A] focus:outline-none focus:ring-1 focus:ring-[#0F9D8A]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Nursing License / RN Number *</span>
                <input
                  type="text"
                  required
                  value={licenseNo}
                  onChange={(e) => setLicenseNo(e.target.value)}
                  placeholder="e.g., RN-MA-72410"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F9D8A] focus:outline-none focus:ring-1 focus:ring-[#0F9D8A]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Qualification *</span>
                <input
                  type="text"
                  required
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  placeholder="e.g., BSN, CCRN / MSN, RN"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F9D8A] focus:outline-none focus:ring-1 focus:ring-[#0F9D8A]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Years of Experience</span>
                <input
                  type="number"
                  min={0}
                  max={45}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F9D8A] focus:outline-none focus:ring-1 focus:ring-[#0F9D8A]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Phone Number *</span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 201-1199"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F9D8A] focus:outline-none focus:ring-1 focus:ring-[#0F9D8A]"
                />
              </label>

              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-xs font-medium text-slate-800">Work Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nurse.name@medcore.health"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F9D8A] focus:outline-none focus:ring-1 focus:ring-[#0F9D8A]"
                />
              </label>
            </div>
          </section>

          {/* Section 2: Ward Allocation & Default Roster Shift */}
          <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <header className="border-b border-slate-200 pb-3">
              <h2 className="text-base font-semibold text-[#142D4E]">
                2. Ward Allocation &amp; Default Roster Shift
              </h2>
            </header>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Primary Assigned Ward *</span>
                <select
                  value={ward}
                  onChange={(e) => setWard(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F9D8A] focus:outline-none focus:ring-1 focus:ring-[#0F9D8A]"
                >
                  {WARDS.map((w) => (
                    <option key={w}>{w}</option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Default Shift Slot *</span>
                <select
                  value={shift}
                  onChange={(e) => setShift(e.target.value as Nurse["shift"])}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F9D8A] focus:outline-none focus:ring-1 focus:ring-[#0F9D8A]"
                >
                  <option value="Morning">Morning (07:00 AM – 03:00 PM)</option>
                  <option value="Evening">Evening (03:00 PM – 11:00 PM)</option>
                  <option value="Night">Night (11:00 PM – 07:00 AM)</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Assigned Bed Ratio / Capacity</span>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={assignedBeds}
                  onChange={(e) => setAssignedBeds(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F9D8A] focus:outline-none focus:ring-1 focus:ring-[#0F9D8A]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Initial Duty Status</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as Nurse["status"])}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F9D8A] focus:outline-none focus:ring-1 focus:ring-[#0F9D8A]"
                >
                  <option value="On Duty">On Duty</option>
                  <option value="Off Duty">Off Duty</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </label>
            </div>
          </section>

          {/* Section 3: Clinical Certifications */}
          <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <header className="border-b border-slate-200 pb-3">
              <h2 className="text-base font-semibold text-[#142D4E]">
                3. Clinical Certifications &amp; Competencies
              </h2>
            </header>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {CERTIFICATIONS.map((cert) => {
                const checked = selectedCerts.includes(cert);
                return (
                  <label
                    key={cert}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg border p-2.5 text-sm transition-colors ${
                      checked
                        ? "border-[#0F9D8A] bg-[#E6F7F4]/60 text-[#142D4E] font-medium"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCert(cert)}
                      className="h-4 w-4 rounded accent-[#0F9D8A]"
                    />
                    <span>{cert}</span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Form Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2 pb-6">
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Reset Form
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F9D8A] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0B7D6E]"
            >
              <UserPlus className="h-4 w-4" />
              <span>Add Nurse &amp; Initialize Roster</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
