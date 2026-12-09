"use client";

import React, { useEffect, useMemo, useState } from "react";
import { BellRing, Calendar as CalendarIcon, CheckCircle2, Clock, List, Plus, X, XCircle } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader, StatCard } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { Appointment, AppointmentStatus } from "@/types/erp";

const ALL_STATUSES: AppointmentStatus[] = [
  "Scheduled",
  "Confirmed",
  "Checked In",
  "Completed",
  "Cancelled",
  "No Show",
];

const CALENDAR_DAYS = [
  { date: "2026-12-07", label: "Mon 07" },
  { date: "2026-12-08", label: "Tue 08" },
  { date: "2026-12-09", label: "Wed 09 (Today)" },
  { date: "2026-12-10", label: "Thu 10" },
  { date: "2026-12-11", label: "Fri 11" },
  { date: "2026-12-12", label: "Sat 12" },
];

export default function AppointmentsPage() {
  const { appointments, patients, doctors, clinics, addAppointment, updateAppointmentStatus, pushToast } = useErp();

  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
  const [rangeMode, setRangeMode] = useState<"Daily" | "Weekly" | "Monthly">("Weekly");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [bookingOpen, setBookingOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("action") === "new") {
      setBookingOpen(true);
    }
  }, []);

  const [form, setForm] = useState({
    patientId: patients[0]?.id || "",
    doctorId: doctors[0]?.id || "",
    date: "2026-12-09",
    time: "03:00 PM",
    type: "New Visit" as Appointment["type"],
    branch: clinics[0]?.name || "MedCore Flagship Hospital",
    notes: "",
  });

  const filtered = useMemo(() => {
    return appointments.filter((a) => {
      const matchesStatus = statusFilter === "All" ? true : a.status === statusFilter;
      const matchesDate = selectedDate ? a.date === selectedDate : true;
      return matchesStatus && matchesDate;
    });
  }, [appointments, statusFilter, selectedDate]);

  const visibleCalendarDays = useMemo(() => {
    if (!selectedDate) return CALENDAR_DAYS;
    const existing = CALENDAR_DAYS.find((d) => d.date === selectedDate);
    return existing ? [existing] : [{ date: selectedDate, label: selectedDate }];
  }, [selectedDate]);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find((p) => p.id === form.patientId);
    const doctor = doctors.find((d) => d.id === form.doctorId);
    if (!patient || !doctor) return;
    addAppointment({
      patientId: patient.id,
      patientName: patient.fullName,
      doctorId: doctor.id,
      doctorName: doctor.name,
      department: doctor.department,
      date: form.date,
      time: form.time,
      type: form.type,
      status: "Scheduled",
      fee: doctor.consultationFee,
      branch: form.branch,
      notes: form.notes,
    });
    setBookingOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointment Management"
        subtitle="Multi-branch scheduling calendar, doctor availability, check-ins, and automated patient reminders"
        actions={
          <>
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
              <button
                onClick={() => setViewMode("calendar")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  viewMode === "calendar" ? "bg-[#142D4E] text-white" : "text-slate-600"
                }`}
              >
                <CalendarIcon className="h-3.5 w-3.5" />
                Calendar
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  viewMode === "list" ? "bg-[#142D4E] text-white" : "text-slate-600"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                List View
              </button>
            </div>
            <button
              onClick={() => setBookingOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#0B7D6E]"
            >
              <Plus className="h-4 w-4" />
              Book Appointment
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Scheduled" value={appointments.length} icon={CalendarIcon} accent="teal" />
        <StatCard
          label="Checked In Today"
          value={appointments.filter((a) => a.status === "Checked In").length}
          icon={CheckCircle2}
          accent="sky"
        />
        <StatCard
          label="Confirmed Upcoming"
          value={appointments.filter((a) => a.status === "Confirmed").length}
          icon={Clock}
          accent="navy"
        />
        <StatCard
          label="Cancelled / No Show"
          value={appointments.filter((a) => a.status === "Cancelled" || a.status === "No Show").length}
          icon={XCircle}
          accent="rose"
        />
      </div>

      {/* Filters, Date Picker & Range */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {["All", ...ALL_STATUSES].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                statusFilter === st
                  ? "bg-[#0F9D8A] text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Date Calendar Filter */}
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1">
            <CalendarIcon className="h-3.5 w-3.5 text-[#0F9D8A]" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              aria-label="Filter appointments by date"
              className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none"
            />
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate("")}
                title="Clear date filter"
                className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
            {(["Daily", "Weekly", "Monthly"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setRangeMode(mode)}
                className={`rounded-md px-3 py-1 font-medium ${
                  rangeMode === mode ? "bg-[#EAF0F7] text-[#142D4E]" : "text-slate-500"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-4">
        {/* Main Calendar or List */}
        <div className="xl:col-span-3">
          {viewMode === "calendar" && !selectedDate ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {visibleCalendarDays.map((day) => {
                const dayItems = filtered.filter((a) => a.date === day.date);
                return (
                  <Card key={day.date} className="flex flex-col">
                    <div
                      className={`flex items-center justify-between border-b px-4 py-3 ${
                        day.date === "2026-12-09"
                          ? "border-[#0F9D8A]/20 bg-[#E6F7F4]/60"
                          : "border-slate-100 bg-slate-50/70"
                      }`}
                    >
                      <span className="text-xs font-bold text-[#142D4E]">{day.label}</span>
                      <Badge variant={dayItems.length > 0 ? "teal" : "neutral"}>{dayItems.length} slots</Badge>
                    </div>
                    <div className="flex-1 space-y-2.5 p-3">
                      {dayItems.length === 0 ? (
                        <p className="py-6 text-center text-[11px] text-slate-400">Open availability</p>
                      ) : (
                        dayItems.map((apt) => (
                          <div
                            key={apt.id}
                            className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-xs transition-all hover:border-[#0F9D8A]/40"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-[#0F9D8A]">{apt.time}</span>
                              <StatusBadge status={apt.status} />
                            </div>
                            <p className="mt-1.5 text-xs font-semibold text-slate-900">{apt.patientName}</p>
                            <p className="text-[11px] text-slate-500">
                              {apt.doctorName} · {apt.department}
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {apt.status === "Scheduled" && (
                                <button
                                  onClick={() => updateAppointmentStatus(apt.id, "Confirmed")}
                                  className="rounded-md bg-[#E6F7F4] px-2 py-1 text-[10px] font-semibold text-[#0B7D6E] hover:bg-[#0F9D8A] hover:text-white"
                                >
                                  Confirm
                                </button>
                              )}
                              {(apt.status === "Confirmed" || apt.status === "Scheduled") && (
                                <button
                                  onClick={() => updateAppointmentStatus(apt.id, "Checked In")}
                                  className="rounded-md bg-sky-50 px-2 py-1 text-[10px] font-semibold text-sky-700 hover:bg-sky-600 hover:text-white"
                                >
                                  Check In
                                </button>
                              )}
                              {apt.status === "Checked In" && (
                                <button
                                  onClick={() => updateAppointmentStatus(apt.id, "Completed")}
                                  className="rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-600 hover:text-white"
                                >
                                  Complete
                                </button>
                              )}
                              <button
                                onClick={() =>
                                  pushToast({
                                    title: "Reminder Sent",
                                    description: `SMS & email reminder dispatched to ${apt.patientName}`,
                                    type: "info",
                                  })
                                }
                                className="rounded-md border border-slate-200 px-2 py-1 text-[10px] font-medium text-slate-600 hover:bg-slate-50"
                              >
                                <BellRing className="mr-0.5 inline h-3 w-3" />
                                Remind
                              </button>
                              {apt.status !== "Cancelled" && apt.status !== "Completed" && (
                                <button
                                  onClick={() => setCancelTarget(apt)}
                                  className="rounded-md px-2 py-1 text-[10px] font-medium text-rose-600 hover:bg-rose-50"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card>
              {selectedDate && (
                <CardHeader
                  title={`Appointments on ${selectedDate}`}
                  subtitle={`${filtered.length} appointment${filtered.length === 1 ? "" : "s"} found for selected date`}
                  action={
                    <button
                      onClick={() => setSelectedDate("")}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Show All Dates
                    </button>
                  }
                />
              )}
              <div className="smooth-scroll overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
                      <th className="px-4 py-3">Date &amp; Time</th>
                      <th className="px-4 py-3">Patient</th>
                      <th className="px-4 py-3">Doctor</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Update Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-xs text-slate-400">
                          No appointments found for {selectedDate || "this filter"}.
                        </td>
                      </tr>
                    ) : (
                      filtered.map((apt) => (
                        <tr key={apt.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 font-medium text-slate-900">
                            {apt.date} <span className="text-[#0F9D8A]">{apt.time}</span>
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-800">{apt.patientName}</td>
                          <td className="px-4 py-3">
                            <p className="font-medium text-slate-800">{apt.doctorName}</p>
                            <p className="text-[11px] text-slate-500">{apt.department}</p>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{apt.type}</td>
                          <td className="px-4 py-3">
                            <StatusBadge status={apt.status} />
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={apt.status}
                              onChange={(e) =>
                                updateAppointmentStatus(apt.id, e.target.value as AppointmentStatus)
                              }
                              className="rounded-lg border border-slate-200 px-2 py-1 text-xs focus:border-[#0F9D8A] focus:outline-none"
                            >
                              {ALL_STATUSES.map((s) => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>

        {/* Doctor Availability Sidebar */}
        <Card className="h-fit">
          <CardHeader title="Live Doctor Availability" subtitle="Real-time clinical roster" />
          <CardBody className="space-y-3">
            {doctors.map((doc) => (
              <div key={doc.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-900">{doc.name}</p>
                    <p className="text-[11px] text-slate-500">{doc.department}</p>
                  </div>
                  <StatusBadge status={doc.availability} />
                </div>
                <p className="mt-2 text-[11px] text-slate-500">{doc.schedule}</p>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      {/* Book Appointment Modal */}
      <Modal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        title="Book New Appointment"
        subtitle="Schedule an outpatient, follow-up, or teleconsultation slot"
      >
        <form onSubmit={handleBook} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Consulting Doctor *</label>
              <select
                value={form.doctorId}
                onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} — {d.department} (${d.consultationFee})
                  </option>
                ))}
              </select>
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
              <label className="mb-1 block text-xs font-semibold text-slate-700">Time Slot *</label>
              <select
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                {["09:00 AM", "09:30 AM", "10:15 AM", "11:00 AM", "11:45 AM", "02:00 PM", "03:00 PM", "04:15 PM"].map(
                  (t) => (
                    <option key={t}>{t}</option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Visit Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as Appointment["type"] })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                <option>New Visit</option>
                <option>Follow-up</option>
                <option>Teleconsult</option>
                <option>Emergency</option>
                <option>Diagnostic Referral</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Facility / Branch</label>
              <select
                value={form.branch}
                onChange={(e) => setForm({ ...form, branch: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                {clinics.map((c) => (
                  <option key={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Clinical Notes / Reason</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              placeholder="Brief reason for visit..."
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setBookingOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0F9D8A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0B7D6E]"
            >
              Confirm Booking
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) updateAppointmentStatus(cancelTarget.id, "Cancelled");
        }}
        title="Cancel Appointment"
        description={`Are you sure you want to cancel ${cancelTarget?.patientName}'s appointment with ${cancelTarget?.doctorName} on ${cancelTarget?.date}?`}
        confirmLabel="Yes, Cancel Appointment"
        danger
      />
    </div>
  );
}
