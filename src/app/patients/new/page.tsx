"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, UserCheck, X } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { Patient } from "@/types/erp";

const EXISTING_CONDITIONS = [
  "Hypertension",
  "Diabetes Mellitus",
  "Asthma / COPD",
  "Cardiac History",
  "Renal Disease",
  "Past Surgeries",
];

export default function PatientRegistrationPage() {
  const { patients, addPatient } = useErp();

  const nextPatientId = useMemo(
    () => `PT-2026-${String(patients.length + 1).padStart(3, "0")}`,
    [patients.length]
  );

  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState<"" | Patient["gender"]>("");
  const [dob, setDob] = useState("");
  const [bloodGroup, setBloodGroup] = useState<"" | Patient["bloodGroup"]>("");
  const [visitType, setVisitType] = useState("opd");

  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");

  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyRelation, setEmergencyRelation] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [guardianName, setGuardianName] = useState("");
  const [guardianRelation, setGuardianRelation] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");

  const [allergies, setAllergies] = useState<string[]>(["Penicillin"]);
  const [allergyInput, setAllergyInput] = useState("");
  const [selectedConditions, setSelectedConditions] = useState<string[]>([]);
  const [historyNotes, setHistoryNotes] = useState("");

  const [registeredPatient, setRegisteredPatient] = useState<Patient | null>(null);

  const handleAddAllergy = () => {
    const val = allergyInput.trim();
    if (!val) return;
    if (!allergies.includes(val)) {
      setAllergies((prev) => [...prev, val]);
    }
    setAllergyInput("");
  };

  const handleRemoveAllergy = (tag: string) => {
    setAllergies((prev) => prev.filter((a) => a !== tag));
  };

  const toggleCondition = (condition: string) => {
    setSelectedConditions((prev) =>
      prev.includes(condition) ? prev.filter((c) => c !== condition) : [...prev, condition]
    );
  };

  const handleReset = () => {
    setFullName("");
    setGender("");
    setDob("");
    setBloodGroup("");
    setVisitType("opd");
    setPhone("");
    setEmail("");
    setAddress("");
    setEmergencyName("");
    setEmergencyRelation("");
    setEmergencyPhone("");
    setGuardianName("");
    setGuardianRelation("");
    setGuardianPhone("");
    setAllergies(["Penicillin"]);
    setAllergyInput("");
    setSelectedConditions([]);
    setHistoryNotes("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const age = dob
      ? Math.max(0, new Date().getFullYear() - new Date(dob).getFullYear())
      : 30;

    const medicalHistory = [
      ...selectedConditions,
      ...(historyNotes.trim() ? [historyNotes.trim()] : []),
    ];

    const created = addPatient({
      fullName: fullName.trim(),
      gender: (gender || "Other") as Patient["gender"],
      dob: dob || "1990-01-01",
      age,
      bloodGroup: (bloodGroup || "O+") as Patient["bloodGroup"],
      phone: phone.trim(),
      email: email.trim() || "not-provided@medcore.health",
      address: address.trim(),
      emergencyContactName: emergencyName.trim(),
      emergencyContactPhone: emergencyPhone.trim(),
      guardianName: guardianName.trim() || undefined,
      guardianRelation: guardianRelation.trim() || emergencyRelation.trim() || undefined,
      medicalHistory: medicalHistory.length > 0 ? medicalHistory : ["No prior medical conditions"],
      allergies: allergies.length > 0 ? allergies : ["None Known"],
      status:
        visitType === "emergency"
          ? "Critical"
          : visitType === "ipd"
          ? "Admitted"
          : "Active",
    });

    setRegisteredPatient(created);
    handleReset();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="-m-4 sm:-m-6 flex min-h-full flex-col bg-[#F6F8FB]">
      {/* Contextual Top Bar */}
      <div className="sticky top-16 z-10 flex h-14 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
        <Link
          href="/patients"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-[#142D4E]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Patient Directory</span>
        </Link>

        <span className="rounded-full bg-[#E6F7F4] px-3 py-1 font-mono text-xs font-semibold text-[#0B7D6E] tabular-nums ring-1 ring-[#0F9D8A]/20">
          ID: {nextPatientId}
        </span>
      </div>

      {/* Main Form Content */}
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-4 sm:p-6">
        {/* Success Banner */}
        {registeredPatient && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#047857]/30 bg-[#D1FAE5] p-4 text-[#065F46]"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="text-sm font-medium">
                Patient record <strong>{registeredPatient.id}</strong> ({registeredPatient.fullName}) registered successfully.
              </span>
            </div>
            <Link
              href={`/patients/${registeredPatient.id}`}
              className="text-xs font-semibold underline hover:opacity-80"
            >
              Open Profile
            </Link>
          </div>
        )}

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#142D4E]">
            Register New Patient
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create a unified medical record for OPD consultations, IPD admissions, or diagnostic orders.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* Section 1: Demographics & Identity */}
          <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <header className="border-b border-slate-200 pb-3">
              <h2 className="text-base font-semibold text-slate-900">
                1. Demographics &amp; Identity
              </h2>
            </header>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">
                  Patient ID (Auto-generated)
                </span>
                <input
                  type="text"
                  value={nextPatientId}
                  readOnly
                  className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-sm text-slate-600 tabular-nums focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Full Name *</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Marcus Vance"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00685B] focus:outline-none focus:ring-1 focus:ring-[#00685B]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Gender *</span>
                <select
                  required
                  value={gender}
                  onChange={(e) => setGender(e.target.value as Patient["gender"])}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#00685B] focus:outline-none focus:ring-1 focus:ring-[#00685B]"
                >
                  <option value="">Select gender</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Date of Birth *</span>
                <input
                  type="date"
                  required
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#00685B] focus:outline-none focus:ring-1 focus:ring-[#00685B]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Blood Group</span>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value as Patient["bloodGroup"])}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#00685B] focus:outline-none focus:ring-1 focus:ring-[#00685B]"
                >
                  <option value="">Select blood group</option>
                  {(["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"] as const).map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Visit Type</span>
                <select
                  value={visitType}
                  onChange={(e) => setVisitType(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#00685B] focus:outline-none focus:ring-1 focus:ring-[#00685B]"
                >
                  <option value="opd">OPD Consultation</option>
                  <option value="diagnostic">Walk-in Diagnostic</option>
                  <option value="ipd">IPD Admission</option>
                  <option value="emergency">Emergency</option>
                </select>
              </label>
            </div>
          </section>

          {/* Section 2: Contact & Address */}
          <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <header className="border-b border-slate-200 pb-3">
              <h2 className="text-base font-semibold text-slate-900">
                2. Contact &amp; Address
              </h2>
            </header>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Phone Number *</span>
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00685B] focus:outline-none focus:ring-1 focus:ring-[#00685B]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Email Address</span>
                <input
                  type="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="patient@example.com"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00685B] focus:outline-none focus:ring-1 focus:ring-[#00685B]"
                />
              </label>

              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-xs font-medium text-slate-800">Residential Address *</span>
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street address, apartment/unit, city, state, postal code"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00685B] focus:outline-none focus:ring-1 focus:ring-[#00685B]"
                />
              </label>
            </div>
          </section>

          {/* Section 3: Emergency Contact & Guardian */}
          <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <header className="border-b border-slate-200 pb-3">
              <h2 className="text-base font-semibold text-slate-900">
                3. Emergency Contact &amp; Guardian Information
              </h2>
            </header>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Emergency Contact Name *</span>
                <input
                  type="text"
                  required
                  value={emergencyName}
                  onChange={(e) => setEmergencyName(e.target.value)}
                  placeholder="Full name"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00685B] focus:outline-none focus:ring-1 focus:ring-[#00685B]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Relationship</span>
                <input
                  type="text"
                  value={emergencyRelation}
                  onChange={(e) => setEmergencyRelation(e.target.value)}
                  placeholder="e.g., Spouse, Sibling"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00685B] focus:outline-none focus:ring-1 focus:ring-[#00685B]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Emergency Phone *</span>
                <input
                  type="tel"
                  required
                  value={emergencyPhone}
                  onChange={(e) => setEmergencyPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00685B] focus:outline-none focus:ring-1 focus:ring-[#00685B]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Guardian Name (if applicable)</span>
                <input
                  type="text"
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  placeholder="Parent or legal guardian"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00685B] focus:outline-none focus:ring-1 focus:ring-[#00685B]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Guardian Relationship</span>
                <input
                  type="text"
                  value={guardianRelation}
                  onChange={(e) => setGuardianRelation(e.target.value)}
                  placeholder="e.g., Parent, Caregiver"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00685B] focus:outline-none focus:ring-1 focus:ring-[#00685B]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Guardian Phone</span>
                <input
                  type="tel"
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00685B] focus:outline-none focus:ring-1 focus:ring-[#00685B]"
                />
              </label>
            </div>
          </section>

          {/* Section 4: Medical History & Allergies */}
          <section className="flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <header className="border-b border-slate-200 pb-3">
              <h2 className="text-base font-semibold text-slate-900">
                4. Medical History &amp; Allergies
              </h2>
            </header>

            <div className="flex flex-col gap-5">
              {/* Allergies */}
              <div>
                <p className="mb-2 text-xs font-medium text-slate-800">Known Allergies</p>
                <div className="mb-2.5 flex flex-wrap items-center gap-2">
                  {allergies.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#FEE2E2] px-2.5 py-1 text-xs font-semibold text-[#991B1B]"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveAllergy(tag)}
                        className="rounded-full p-0.5 hover:bg-[#991B1B]/10"
                        aria-label={`Remove ${tag}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex max-w-md items-center gap-2">
                  <input
                    type="text"
                    value={allergyInput}
                    onChange={(e) => setAllergyInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddAllergy();
                      }
                    }}
                    placeholder="Add drug, food, or latex allergy..."
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00685B] focus:outline-none focus:ring-1 focus:ring-[#00685B]"
                  />
                  <button
                    type="button"
                    onClick={handleAddAllergy}
                    className="rounded-lg border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-200"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Existing Conditions */}
              <div>
                <p className="mb-2 text-xs font-medium text-slate-800">Existing Conditions</p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {EXISTING_CONDITIONS.map((condition) => {
                    const checked = selectedConditions.includes(condition);
                    return (
                      <label
                        key={condition}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-lg border p-2.5 text-sm transition-colors ${
                          checked
                            ? "border-[#00685B] bg-[#E0F5F1]/50 text-slate-900"
                            : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCondition(condition)}
                          className="h-4 w-4 rounded accent-[#00685B]"
                        />
                        <span>{condition}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Medical History Notes */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-800">Medical History Notes</span>
                <textarea
                  rows={3}
                  value={historyNotes}
                  onChange={(e) => setHistoryNotes(e.target.value)}
                  placeholder="Summarize prior hospitalizations, ongoing medications, or surgical history..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00685B] focus:outline-none focus:ring-1 focus:ring-[#00685B]"
                />
              </label>
            </div>
          </section>

          {/* Form Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2 pb-6">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
            >
              Reset Form
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F9D8A] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0B7D6E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F9D8A] focus-visible:ring-offset-2"
            >
              <UserCheck className="h-4 w-4" aria-hidden="true" />
              <span>Complete Registration</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
