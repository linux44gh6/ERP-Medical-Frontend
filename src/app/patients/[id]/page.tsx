"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CreditCard,
  FileText,
  FlaskConical,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  PhoneCall,
  Pill,
  ShieldCheck,
  User,
} from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";

const TABS = [
  "Overview",
  "Medical History",
  "Appointments",
  "Prescriptions",
  "Diagnostics",
  "Billing",
  "Documents",
] as const;

type TabKey = (typeof TABS)[number];

export default function PatientProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { patients, appointments, opdVisits, diagnosticOrders, invoices, initiateCall, openSmsModal } = useErp();
  const [activeTab, setActiveTab] = useState<TabKey>("Overview");

  const patient = patients.find((p) => p.id === id) || patients[0];
  const ptAppointments = appointments.filter((a) => a.patientId === patient.id);
  const ptOpd = opdVisits.filter((v) => v.patientId === patient.id);
  const ptDiagnostics = diagnosticOrders.filter((d) => d.patientId === patient.id);
  const ptInvoices = invoices.filter((i) => i.patientId === patient.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/patients"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F9D8A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Patient Registry
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              initiateCall({
                calleeName: patient.fullName,
                calleeType: "Patient",
                phoneNumber: patient.phone,
                calleeSubtitle: `${patient.id} · Blood ${patient.bloodGroup}`,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#142D4E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0E2038]"
          >
            <PhoneCall className="h-3.5 w-3.5 text-teal-300" />
            Call Patient
          </button>
          <button
            onClick={() =>
              openSmsModal({
                recipientName: patient.fullName,
                recipientType: "Patient",
                phoneNumber: patient.phone,
                subtitle: `${patient.id} · Blood ${patient.bloodGroup}`,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#142D4E] hover:bg-slate-50"
          >
            <MessageSquare className="h-3.5 w-3.5 text-[#0F9D8A]" />
            Send SMS
          </button>
          <Link
            href="/appointments"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Book Appointment
          </Link>
          <Link
            href="/diagnostics"
            className="rounded-xl bg-[#0F9D8A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0C8272]"
          >
            Order Diagnostic Test
          </Link>
        </div>
      </div>

      {/* Patient Hero Header */}
      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#142D4E] text-xl font-bold text-white">
              {patient.fullName
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-bold text-[#142D4E]">{patient.fullName}</h1>
                <Badge variant="navy">{patient.id}</Badge>
                <StatusBadge status={patient.status} />
                <Badge variant="danger">Blood {patient.bloodGroup}</Badge>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {patient.gender} · {patient.age} years old (DOB: {patient.dob}) · Registered {patient.registeredDate}
              </p>
              <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-[#0F9D8A]" />
                  {patient.phone}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[#0F9D8A]" />
                  {patient.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#0F9D8A]" />
                  {patient.address}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-right">
            <p className="text-[11px] font-medium text-slate-500">Outstanding Balance</p>
            <p className="mt-0.5 text-xl font-bold text-slate-900">{formatCurrency(patient.outstandingBalance)}</p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {patient.insuranceProvider ? `${patient.insuranceProvider} (${patient.insurancePolicyNo})` : "Self-Pay"}
            </p>
          </div>
        </div>

        {/* 7 Tabs Navigation */}
        <div className="mt-6 flex gap-1 overflow-x-auto border-t border-slate-100 pt-4">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === tab
                  ? "bg-[#0F9D8A] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </Card>

      {/* Tab Content */}
      {activeTab === "Overview" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader title="Demographics & Emergency Contacts" />
            <CardBody className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="font-semibold text-slate-500">Emergency Contact</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{patient.emergencyContactName}</p>
                <p className="text-slate-600">{patient.emergencyContactPhone}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="font-semibold text-slate-500">Guardian / Next of Kin</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {patient.guardianName || patient.emergencyContactName}
                </p>
                <p className="text-slate-600">{patient.guardianRelation || "Primary Emergency Contact"}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="font-semibold text-slate-500">Insurance Coverage</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <ShieldCheck className="h-4 w-4 text-[#0F9D8A]" />
                  {patient.insuranceProvider || "Self-Pay"}
                </p>
                <p className="text-slate-600">Policy: {patient.insurancePolicyNo || "N/A"}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="font-semibold text-slate-500">Last Clinical Visit</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <User className="h-4 w-4 text-[#142D4E]" />
                  {patient.lastVisit}
                </p>
                <p className="text-slate-600">{ptAppointments.length} recorded appointments</p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Allergies & Clinical Alerts" />
            <CardBody className="space-y-4">
              <div>
                <p className="mb-2 text-xs font-semibold text-slate-700">Documented Allergies</p>
                <div className="flex flex-wrap gap-1.5">
                  {patient.allergies.map((a) => (
                    <Badge key={a} variant={a === "None Known" ? "neutral" : "danger"}>
                      <AlertTriangle className="h-3 w-3" />
                      {a}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <p className="mb-2 text-xs font-semibold text-slate-700">Chronic Conditions</p>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {patient.medicalHistory.map((h) => (
                    <li key={h} className="rounded-lg bg-slate-50 px-3 py-2 font-medium text-slate-800">
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </CardBody>
          </Card>
        </div>
      )}

      {activeTab === "Medical History" && (
        <Card>
          <CardHeader title="Longitudinal Medical History & Clinical Visits" />
          <CardBody className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {patient.medicalHistory.map((item) => (
                <Badge key={item} variant="navy">
                  {item}
                </Badge>
              ))}
            </div>
            <div className="space-y-3">
              {ptOpd.length === 0 ? (
                <p className="text-xs text-slate-500">No recent OPD consultation notes recorded for this patient.</p>
              ) : (
                ptOpd.map((visit) => (
                  <div key={visit.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{visit.diagnosis}</p>
                        <p className="text-xs text-slate-500">
                          {visit.visitDate} · {visit.doctorName} ({visit.department})
                        </p>
                      </div>
                      <StatusBadge status={visit.status} />
                    </div>
                    <p className="mt-2 text-xs text-slate-700">{visit.clinicalNotes}</p>
                    <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-slate-500">
                      <span>BP: {visit.vitals.bp}</span>
                      <span>Pulse: {visit.vitals.pulse}</span>
                      <span>Temp: {visit.vitals.temp}</span>
                      <span>SpO2: {visit.vitals.spo2}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardBody>
        </Card>
      )}

      {activeTab === "Appointments" && (
        <Card>
          <CardHeader title="Appointment History" subtitle={`${ptAppointments.length} scheduled or past visits`} />
          <CardBody>
            <div className="divide-y divide-slate-100">
              {ptAppointments.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">No appointments found.</p>
              ) : (
                ptAppointments.map((a) => (
                  <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-[#0F9D8A]" />
                      <div>
                        <p className="text-xs font-semibold text-slate-900">
                          {a.doctorName} · {a.department}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {a.date} at {a.time} · {a.type} · {a.branch}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                ))
              )}
            </div>
          </CardBody>
        </Card>
      )}

      {activeTab === "Prescriptions" && (
        <Card>
          <CardHeader title="Prescription History" />
          <CardBody className="space-y-3">
            {ptOpd.flatMap((v) => v.prescriptions).length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">No active prescriptions recorded.</p>
            ) : (
              ptOpd.map((v) =>
                v.prescriptions.map((rx, idx) => (
                  <div key={`${v.id}-${idx}`} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                    <div className="flex items-center gap-3">
                      <Pill className="h-4 w-4 text-[#0F9D8A]" />
                      <div>
                        <p className="text-xs font-semibold text-slate-900">{rx.medicine}</p>
                        <p className="text-[11px] text-slate-500">
                          {rx.dosage} · {rx.frequency} · {rx.duration}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-500">Prescribed by {v.doctorName}</span>
                  </div>
                ))
              )
            )}
          </CardBody>
        </Card>
      )}

      {activeTab === "Diagnostics" && (
        <Card>
          <CardHeader title="Diagnostic & Laboratory History" />
          <CardBody className="space-y-3">
            {ptDiagnostics.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">No diagnostic orders found.</p>
            ) : (
              ptDiagnostics.map((ord) => (
                <div key={ord.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center gap-3">
                    <FlaskConical className="h-5 w-5 text-[#0F9D8A]" />
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        {ord.orderNumber} — {ord.testNames.join(", ")}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {ord.orderDate} · Referred by {ord.referringDoctor} · Barcode {ord.sampleBarcode}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={ord.status} />
                    <Link
                      href="/diagnostics"
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#142D4E] hover:bg-slate-50"
                    >
                      Open Report
                    </Link>
                  </div>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      )}

      {activeTab === "Billing" && (
        <Card>
          <CardHeader title="Billing & Payment Ledger" />
          <CardBody className="space-y-3">
            {ptInvoices.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">No invoices found.</p>
            ) : (
              ptInvoices.map((inv) => (
                <div key={inv.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3.5">
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-4 w-4 text-[#142D4E]" />
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        {inv.invoiceNo} ({inv.department})
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Issued {inv.date} · Paid {formatCurrency(inv.paidAmount)} of {formatCurrency(inv.totalAmount)}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={inv.status} />
                </div>
              ))
            )}
          </CardBody>
        </Card>
      )}

      {activeTab === "Documents" && (
        <Card>
          <CardHeader title="Clinical Documents & Consent Forms" />
          <CardBody className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { name: "HIPAA Privacy & Consent Form.pdf", date: patient.registeredDate, size: "240 KB" },
              { name: "Insurance Verification Card.pdf", date: patient.registeredDate, size: "184 KB" },
              { name: "Latest Diagnostic Summary.pdf", date: patient.lastVisit, size: "412 KB" },
            ].map((doc) => (
              <div key={doc.name} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EAF0F7] text-[#142D4E]">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-slate-900">{doc.name}</p>
                  <p className="text-[11px] text-slate-500">
                    {doc.date} · {doc.size}
                  </p>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      )}
    </div>
  );
}
