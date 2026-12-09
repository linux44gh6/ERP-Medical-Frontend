"use client";

import React from "react";
import { Briefcase, CalendarCheck2, Check, Clock, MessageSquare, PhoneCall, X } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, StatCard } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";

export default function HrPage() {
  const { staff, leaveRequests, updateLeaveStatus, initiateCall, openSmsModal } = useErp();

  const avgAttendance = (staff.reduce((s, e) => s + e.attendanceRate, 0) / Math.max(1, staff.length)).toFixed(1);

  return (
    <div className="space-y-6">
      <PageHeader
        title="HR & Employee Management"
        subtitle="Hospital workforce directory, shift attendance analytics, and leave approval workflows"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Employees" value={staff.length + 184} icon={Briefcase} accent="navy" />
        <StatCard label="Avg Attendance Rate" value={`${avgAttendance}%`} trend="+1.2%" icon={CalendarCheck2} accent="teal" />
        <StatCard
          label="Pending Leave Requests"
          value={leaveRequests.filter((l) => l.status === "Pending").length}
          icon={Clock}
          accent="amber"
        />
      </div>

      <Card>
        <CardHeader title="Employee Directory & Attendance" />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Emp Code</th>
                <th className="px-4 py-3">Name &amp; Role</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Shift</th>
                <th className="px-4 py-3">Attendance</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Call</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staff.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5 font-mono font-semibold text-[#142D4E]">{e.employeeCode}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900">{e.name}</p>
                    <p className="text-[11px] text-slate-500">{e.role}</p>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">{e.department}</td>
                  <td className="px-4 py-3.5 text-slate-600">{e.shift}</td>
                  <td className="px-4 py-3.5 font-bold text-[#0F9D8A]">{e.attendanceRate}%</td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={e.status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() =>
                          initiateCall({
                            calleeName: e.name,
                            calleeType: "Staff",
                            phoneNumber: e.phone,
                            calleeSubtitle: `${e.role} · ${e.department}`,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-[#E6F7F4] px-2.5 py-1 text-[11px] font-semibold text-[#0B7D6E] hover:bg-[#0F9D8A] hover:text-white"
                      >
                        <PhoneCall className="h-3 w-3" />
                        Call
                      </button>
                      <button
                        onClick={() =>
                          openSmsModal({
                            recipientName: e.name,
                            recipientType: "Staff",
                            phoneNumber: e.phone,
                            subtitle: `${e.role} · ${e.department}`,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-[#EAF0F7] px-2.5 py-1 text-[11px] font-semibold text-[#142D4E] hover:bg-[#142D4E] hover:text-white"
                      >
                        <MessageSquare className="h-3 w-3" />
                        SMS
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <CardHeader title="Leave Management Queue" subtitle="Approve or reject employee leave requests" />
        <div className="divide-y divide-slate-100">
          {leaveRequests.map((lv) => (
            <div key={lv.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs">
              <div>
                <p className="font-semibold text-slate-900">
                  {lv.employeeName} <span className="text-slate-400">· {lv.department}</span>
                </p>
                <p className="text-[11px] text-slate-500">
                  {lv.leaveType} Leave ({lv.days} days): {lv.fromDate} → {lv.toDate} · Reason: {lv.reason}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={lv.status} />
                {lv.status === "Pending" && (
                  <>
                    <button
                      onClick={() => updateLeaveStatus(lv.id, "Approved")}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                    >
                      <Check className="h-3 w-3" />
                      Approve
                    </button>
                    <button
                      onClick={() => updateLeaveStatus(lv.id, "Rejected")}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-600 hover:text-white"
                    >
                      <X className="h-3 w-3" />
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
