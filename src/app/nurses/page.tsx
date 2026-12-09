"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BedDouble,
  CalendarRange,
  Clock,
  Download,
  HeartPulse,
  MessageSquare,
  Moon,
  PhoneCall,
  Printer,
  Sparkles,
  Sun,
  Sunrise,
  UserPlus,
  Users,
} from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader, StatCard } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Nurse, RosterDay, RosterShiftType } from "@/types/erp";
import { exportToCsv } from "@/lib/utils";

const DAYS: RosterDay[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const WARDS = [
  "All Wards",
  "ICU Ward A",
  "General Medical Ward",
  "Private Suites Floor 4",
  "Emergency Bay",
  "Pediatric & NICU",
  "Surgical Recovery",
  "Cardiology Telemetry",
];

const SHIFT_META: Record<
  RosterShiftType,
  { label: string; time: string; cellClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  Morning: {
    label: "Morning",
    time: "07:00 – 15:00",
    cellClass: "bg-[#E6F7F4] text-[#0B7D6E] border-[#0F9D8A]/30 hover:bg-[#0F9D8A] hover:text-white",
    icon: Sunrise,
  },
  Evening: {
    label: "Evening",
    time: "15:00 – 23:00",
    cellClass: "bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-600 hover:text-white",
    icon: Sun,
  },
  Night: {
    label: "Night",
    time: "23:00 – 07:00",
    cellClass: "bg-[#EAF0F7] text-[#142D4E] border-[#142D4E]/25 hover:bg-[#142D4E] hover:text-white",
    icon: Moon,
  },
  Off: {
    label: "Rest / Off",
    time: "Day Off",
    cellClass: "bg-slate-50 text-slate-400 border-slate-200/80 hover:bg-slate-200 hover:text-slate-700",
    icon: Clock,
  },
};

export default function NursesPage() {
  const { nurses, nurseRoster, assignNurseShift, autoBalanceNurseRoster, updateNurseStatus, initiateCall, openSmsModal } = useErp();

  const [activeTab, setActiveTab] = useState<"roster" | "directory">("roster");
  const [wardFilter, setWardFilter] = useState("All Wards");
  const [search, setSearch] = useState("");

  // Edit shift cell modal state
  const [editCell, setEditCell] = useState<{
    nurse: Nurse;
    day: RosterDay;
    shift: RosterShiftType;
    ward: string;
  } | null>(null);

  const filteredNurses = useMemo(() => {
    return nurses.filter((n) => {
      const matchesWard = wardFilter === "All Wards" || n.ward === wardFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        n.name.toLowerCase().includes(q) ||
        n.ward.toLowerCase().includes(q) ||
        n.qualification.toLowerCase().includes(q) ||
        (n.licenseNo || "").toLowerCase().includes(q);
      return matchesWard && matchesQuery;
    });
  }, [nurses, wardFilter, search]);

  const getShiftFor = (nurseId: string, day: RosterDay, fallbackWard: string) => {
    const found = nurseRoster.find((r) => r.nurseId === nurseId && r.day === day);
    return found || { nurseId, day, shift: "Off" as RosterShiftType, ward: fallbackWard };
  };

  const totalActiveShifts = nurseRoster.filter((r) => r.shift !== "Off").length;

  const handleExportRoster = () => {
    const rows = filteredNurses.map((n) => {
      const row: Record<string, string> = {
        NurseID: n.id,
        Name: n.name,
        Ward: n.ward,
        Qualification: n.qualification,
      };
      DAYS.forEach((d) => {
        const entry = getShiftFor(n.id, d, n.ward);
        row[d] = entry.shift === "Off" ? "OFF" : `${entry.shift} (${entry.ward})`;
      });
      return row;
    });
    exportToCsv("medcore-nurse-weekly-roster", rows);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nurse Management & Shift Roster"
        subtitle="Weekly 24/7 ward shift scheduling, nurse-to-bed ratios, and registered nursing staff directory"
        actions={
          <>
            <button
              onClick={handleExportRoster}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              Export Roster
            </button>
            <Link
              href="/nurses/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0B7D6E]"
            >
              <UserPlus className="h-4 w-4" />
              Add New Nurse
            </Link>
          </>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Registered Nurses" value={nurses.length} icon={HeartPulse} accent="teal" />
        <StatCard
          label="Currently On Duty"
          value={nurses.filter((n) => n.status === "On Duty").length}
          subtext={`${nurses.filter((n) => n.status === "On Leave").length} on leave`}
          icon={Clock}
          accent="navy"
        />
        <StatCard
          label="Assigned Beds Covered"
          value={nurses.reduce((s, n) => s + n.assignedBeds, 0)}
          icon={BedDouble}
          accent="sky"
        />
        <StatCard
          label="Weekly Duty Shifts"
          value={totalActiveShifts}
          subtext="Across Mon – Sun"
          icon={CalendarRange}
          accent="emerald"
        />
      </div>

      {/* Tabs + Ward Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            onClick={() => setActiveTab("roster")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === "roster" ? "bg-[#142D4E] text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <CalendarRange className="h-3.5 w-3.5" />
            Weekly Shift Roster
          </button>
          <button
            onClick={() => setActiveTab("directory")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === "directory" ? "bg-[#142D4E] text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Nurse Directory ({nurses.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search nurse or ward..."
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#0F9D8A] focus:outline-none"
          />
          <select
            value={wardFilter}
            onChange={(e) => setWardFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#0F9D8A] focus:outline-none"
          >
            {WARDS.map((w) => (
              <option key={w}>{w}</option>
            ))}
          </select>
        </div>
      </div>

      {/* TAB 1: INTERACTIVE WEEKLY ROSTER SYSTEM */}
      {activeTab === "roster" && (
        <Card>
          <CardHeader
            title="Weekly Nursing Duty Roster (Dec 07 – Dec 13, 2026)"
            subtitle="Click any day cell to reassign shift timing or float a nurse to another ward"
            action={
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={autoBalanceNurseRoster}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6F7F4] px-3 py-1.5 text-xs font-semibold text-[#0B7D6E] transition-colors hover:bg-[#0F9D8A] hover:text-white"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Auto-Balance Roster
                </button>
                <button
                  onClick={() => window.print()}
                  className="no-print inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </button>
              </div>
            }
          />

          {/* Shift Legend */}
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-2.5 text-[11px]">
            <span className="font-semibold text-slate-500">Shift Legend:</span>
            {(["Morning", "Evening", "Night", "Off"] as RosterShiftType[]).map((sh) => {
              const Icon = SHIFT_META[sh].icon;
              return (
                <span key={sh} className="inline-flex items-center gap-1.5 text-slate-600">
                  <Icon className="h-3.5 w-3.5 text-[#0F9D8A]" />
                  <strong>{SHIFT_META[sh].label}</strong> ({SHIFT_META[sh].time})
                </span>
              );
            })}
          </div>

          <div className="smooth-scroll w-full overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="w-56 px-4 py-3">Nurse &amp; Primary Ward</th>
                  {DAYS.map((d) => (
                    <th key={d} className="px-2 py-3 text-center">
                      {d}
                    </th>
                  ))}
                  <th className="px-3 py-3 text-center">Shifts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredNurses.map((nurse) => {
                  const activeDaysCount = DAYS.filter(
                    (d) => getShiftFor(nurse.id, d, nurse.ward).shift !== "Off"
                  ).length;
                  return (
                    <tr key={nurse.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{nurse.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {nurse.ward} · {nurse.qualification}
                        </p>
                      </td>
                      {DAYS.map((day) => {
                        const entry = getShiftFor(nurse.id, day, nurse.ward);
                        const meta = SHIFT_META[entry.shift];
                        const ShiftIcon = meta.icon;
                        const floated = entry.shift !== "Off" && entry.ward !== nurse.ward;
                        return (
                          <td key={day} className="p-2 text-center">
                            <button
                              onClick={() =>
                                setEditCell({
                                  nurse,
                                  day,
                                  shift: entry.shift,
                                  ward: entry.ward,
                                })
                              }
                              className={`flex w-full flex-col items-center justify-center gap-0.5 rounded-lg border px-2 py-2 text-[11px] font-semibold transition-all ${meta.cellClass}`}
                              title={`${nurse.name} · ${day}: ${entry.shift} (${entry.ward})`}
                            >
                              <span className="inline-flex items-center gap-1">
                                <ShiftIcon className="h-3 w-3" />
                                {entry.shift}
                              </span>
                              {floated && (
                                <span className="max-w-[78px] truncate text-[9px] font-normal opacity-80">
                                  {entry.ward}
                                </span>
                              )}
                            </button>
                          </td>
                        );
                      })}
                      <td className="px-3 py-3 text-center">
                        <Badge variant={activeDaysCount >= 5 ? "teal" : "neutral"}>
                          {activeDaysCount}d / wk
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              {/* Daily Coverage Footer */}
              <tfoot className="border-t-2 border-slate-200 bg-slate-50/90 text-[11px]">
                <tr>
                  <td className="px-4 py-3 font-bold text-[#142D4E]">Daily Shift Coverage</td>
                  {DAYS.map((day) => {
                    const mCount = filteredNurses.filter(
                      (n) => getShiftFor(n.id, day, n.ward).shift === "Morning"
                    ).length;
                    const eCount = filteredNurses.filter(
                      (n) => getShiftFor(n.id, day, n.ward).shift === "Evening"
                    ).length;
                    const nCount = filteredNurses.filter(
                      (n) => getShiftFor(n.id, day, n.ward).shift === "Night"
                    ).length;
                    return (
                      <td key={day} className="px-2 py-2.5 text-center">
                        <div className="flex flex-col gap-0.5 text-[10px]">
                          <span className="font-semibold text-[#0B7D6E]">M: {mCount}</span>
                          <span className="font-semibold text-sky-700">E: {eCount}</span>
                          <span className="font-semibold text-[#142D4E]">N: {nCount}</span>
                        </div>
                      </td>
                    );
                  })}
                  <td className="px-3 py-3 text-center font-bold text-[#0F9D8A]">
                    {totalActiveShifts} total
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 2: NURSE DIRECTORY */}
      {activeTab === "directory" && (
        <Card>
          <div className="smooth-scroll overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Nurse &amp; License</th>
                  <th className="px-4 py-3">Qualification</th>
                  <th className="px-4 py-3">Assigned Ward</th>
                  <th className="px-4 py-3">Default Shift</th>
                  <th className="px-4 py-3">Beds</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Duty Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredNurses.map((n) => (
                  <tr key={n.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{n.name}</p>
                      <p className="font-mono text-[11px] text-slate-400">
                        {n.id} {n.licenseNo ? `· ${n.licenseNo}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-slate-700">
                        {n.qualification} ({n.experienceYears}y)
                      </p>
                      {n.certifications && n.certifications.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {n.certifications.slice(0, 3).map((c) => (
                            <span
                              key={c}
                              className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600"
                            >
                              {c}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#142D4E]">{n.ward}</td>
                    <td className="px-4 py-3.5">
                      <Badge variant="navy">{n.shift}</Badge>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-800">{n.assignedBeds}</td>
                    <td className="px-4 py-3.5 text-slate-600">
                      <div className="flex items-center gap-2">
                        <span>{n.phone}</span>
                        <button
                          onClick={() =>
                            initiateCall({
                              calleeName: n.name,
                              calleeType: "Nurse",
                              phoneNumber: n.phone,
                              calleeSubtitle: `${n.ward} · ${n.shift} Shift`,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-[#E6F7F4] px-2 py-1 text-[11px] font-semibold text-[#0B7D6E] hover:bg-[#0F9D8A] hover:text-white"
                        >
                          <PhoneCall className="h-3 w-3" />
                          Call
                        </button>
                        <button
                          onClick={() =>
                            openSmsModal({
                              recipientName: n.name,
                              recipientType: "Nurse",
                              phoneNumber: n.phone,
                              subtitle: `${n.ward} · ${n.shift} Shift`,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-[#EAF0F7] px-2 py-1 text-[11px] font-semibold text-[#142D4E] hover:bg-[#142D4E] hover:text-white"
                        >
                          <MessageSquare className="h-3 w-3" />
                          SMS
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={n.status} />
                        <select
                          value={n.status}
                          onChange={(e) => updateNurseStatus(n.id, e.target.value as Nurse["status"])}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-600 focus:border-[#0F9D8A] focus:outline-none"
                          aria-label={`Change status for ${n.name}`}
                        >
                          <option value="On Duty">On Duty</option>
                          <option value="Off Duty">Off Duty</option>
                          <option value="On Leave">On Leave</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Edit Roster Shift Cell Modal */}
      <Modal
        open={Boolean(editCell)}
        onClose={() => setEditCell(null)}
        title={`Edit Roster Shift — ${editCell?.nurse.name}`}
        subtitle={`${editCell?.day} shift assignment & ward allocation`}
        size="sm"
      >
        {editCell && (
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-700">Select Shift Slot</label>
              <div className="grid grid-cols-2 gap-2">
                {(["Morning", "Evening", "Night", "Off"] as RosterShiftType[]).map((sh) => {
                  const active = editCell.shift === sh;
                  return (
                    <button
                      type="button"
                      key={sh}
                      onClick={() => setEditCell({ ...editCell, shift: sh })}
                      className={`rounded-xl border p-3 text-left text-xs transition-all ${
                        active
                          ? "border-[#0F9D8A] bg-[#E6F7F4] text-[#0B7D6E] ring-1 ring-[#0F9D8A]/30"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <p className="font-bold">{SHIFT_META[sh].label}</p>
                      <p className="mt-0.5 text-[10px] opacity-80">{SHIFT_META[sh].time}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {editCell.shift !== "Off" && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Assigned Ward for {editCell.day}
                </label>
                <select
                  value={editCell.ward}
                  onChange={(e) => setEditCell({ ...editCell, ward: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#0F9D8A] focus:outline-none"
                >
                  {WARDS.filter((w) => w !== "All Wards").map((w) => (
                    <option key={w}>{w}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setEditCell(null)}
                className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  assignNurseShift(editCell.nurse.id, editCell.day, editCell.shift, editCell.ward);
                  setEditCell(null);
                }}
                className="rounded-lg bg-[#0F9D8A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B7D6E]"
              >
                Save Shift
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
