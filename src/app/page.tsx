"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BedDouble,
  CalendarClock,
  CreditCard,
  DollarSign,
  FlaskConical,
  Hospital,
  Microscope,
  Pill,
  Plus,
  Stethoscope,
  UserPlus,
  UserRoundCheck,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useErp } from "@/context/ErpContext";
import { Card, CardBody, CardHeader, StatCard } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import {
  ADMISSION_TREND_DATA,
  DEPARTMENT_DISTRIBUTION_DATA,
  DIAGNOSTIC_VOLUME_DATA,
  REVENUE_CHART_DATA,
} from "@/data/mockData";
import { formatCompactCurrency, formatCurrency } from "@/lib/utils";

export default function DashboardPage() {
  const {
    currentUser,
    patients,
    appointments,
    doctors,
    beds,
    ipdAdmissions,
    diagnosticOrders,
    invoices,
    notifications,
  } = useErp();

  const availableDoctors = doctors.filter((d) => d.availability === "Available").length;
  const admittedCount = ipdAdmissions.filter((a) => a.status === "Admitted").length;
  const availableBeds = beds.filter((b) => b.status === "Available").length;
  const occupiedBeds = beds.filter((b) => b.status === "Occupied").length;
  const bedOccupancyPct = Math.round((occupiedBeds / Math.max(1, beds.length)) * 100);
  const pendingLabs = diagnosticOrders.filter(
    (o) => o.status !== "Pathologist Approved" && o.status !== "Delivered"
  ).length;
  const totalRevenue = REVENUE_CHART_DATA.reduce(
    (acc, r) => acc + r.opd + r.ipd + r.diagnostics + r.pharmacy,
    0
  );
  const outstandingPayments = invoices.reduce(
    (acc, inv) => acc + Math.max(0, inv.totalAmount - inv.paidAmount),
    0
  );

  const todaysAppointments = appointments.filter((a) => a.date === "2026-12-08");
  const criticalAlerts = notifications.filter((n) => n.severity === "critical" || n.severity === "warning");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hospital Operations Dashboard"
        subtitle={`Welcome back, ${currentUser.name} · ${currentUser.branch} (${currentUser.role})`}
        badge={<Badge variant="teal">Live Telemetry</Badge>}
        actions={
          <>
            <Link
              href="/patients/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0C8272]"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Register Patient
            </Link>
            <Link
              href="/diagnostics?action=new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#142D4E] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0E2038]"
            >
              <Microscope className="h-3.5 w-3.5" />
              New Lab Order
            </Link>
            <Link
              href="/appointments?action=new"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Book Appointment
            </Link>
          </>
        }
      />

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Patients"
          value={(14820 + patients.length).toLocaleString()}
          trend="+8.4%"
          subtext="vs last month"
          icon={Users}
          accent="teal"
        />
        <StatCard
          label="Today's Appointments"
          value={todaysAppointments.length + 137}
          trend="+12.1%"
          subtext={`${todaysAppointments.filter((a) => a.status === "Checked In").length + 18} checked in`}
          icon={CalendarClock}
          accent="sky"
        />
        <StatCard
          label="Available Doctors"
          value={`${availableDoctors} / ${doctors.length}`}
          trend="94% Roster"
          subtext="Across 6 departments"
          icon={UserRoundCheck}
          accent="navy"
        />
        <StatCard
          label="Admitted Patients (IPD)"
          value={admittedCount + 64}
          trend="+4 today"
          subtext="3 critical ICU"
          icon={BedDouble}
          accent="violet"
        />
        <StatCard
          label="Available Beds"
          value={`${availableBeds} / ${beds.length}`}
          trend={`${bedOccupancyPct}% Occupied`}
          trendPositive={bedOccupancyPct < 85}
          subtext="ICU & Wards live"
          icon={Hospital}
          accent="emerald"
        />
        <StatCard
          label="Pending Lab Tests"
          value={pendingLabs + 34}
          trend="8 STAT"
          trendPositive={false}
          subtext="Avg TAT 2.4 hrs"
          icon={FlaskConical}
          accent="amber"
        />
        <StatCard
          label="Total Revenue (H2)"
          value={formatCompactCurrency(totalRevenue)}
          trend="+14.6%"
          subtext="OPD · IPD · Lab · Rx"
          icon={DollarSign}
          accent="teal"
        />
        <StatCard
          label="Outstanding Payments"
          value={formatCurrency(outstandingPayments)}
          trend="4 invoices"
          trendPositive={false}
          subtext="Includes insurance pending"
          icon={CreditCard}
          accent="rose"
        />
      </div>

      {/* Quick Action Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {[
          { label: "OPD Queue", href: "/opd", icon: Stethoscope, desc: "Check-in & vitals" },
          { label: "IPD & Beds", href: "/ipd", icon: BedDouble, desc: "Ward allocation" },
          { label: "Lab Workbench", href: "/laboratory", icon: FlaskConical, desc: "Enter & verify results" },
          { label: "Pharmacy POS", href: "/pharmacy", icon: Pill, desc: "Dispense & billing" },
          { label: "Invoices", href: "/billing", icon: CreditCard, desc: "Collect & print" },
          { label: "Analytics", href: "/reports", icon: Microscope, desc: "Executive reports" },
        ].map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3 transition-all hover:border-[#0F9D8A]/40 hover:shadow-sm"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E6F7F4] text-[#0F9D8A]">
              <item.icon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900">{item.label}</p>
              <p className="truncate text-[11px] text-slate-500">{item.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Revenue Overview */}
        <Card className="xl:col-span-2">
          <CardHeader
            title="Revenue Overview by Service Line"
            subtitle="Monthly consolidated revenue across OPD, IPD, Diagnostics, and Pharmacy"
            action={<Badge variant="navy">Jul – Dec 2026</Badge>}
          />
          <CardBody>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={REVENUE_CHART_DATA} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="ipdGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#142D4E" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#142D4E" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="diagGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0F9D8A" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#0F9D8A" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${v / 1000}k`}
                  />
                  <Tooltip
                    formatter={(val: number) => formatCurrency(val)}
                    contentStyle={{ borderRadius: 12, borderColor: "#E2E8F0", fontSize: 12 }}
                  />
                  <Area type="monotone" dataKey="ipd" name="IPD Care" stroke="#142D4E" strokeWidth={2.2} fill="url(#ipdGrad)" />
                  <Area type="monotone" dataKey="diagnostics" name="Diagnostics" stroke="#0F9D8A" strokeWidth={2.2} fill="url(#diagGrad)" />
                  <Area type="monotone" dataKey="opd" name="OPD" stroke="#3B82F6" strokeWidth={1.8} fill="none" />
                  <Area type="monotone" dataKey="pharmacy" name="Pharmacy" stroke="#F59E0B" strokeWidth={1.8} fill="none" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        {/* Department Distribution & Bed Occupancy */}
        <Card>
          <CardHeader title="Department Patient Distribution" subtitle="Active patient load & bed utilization" />
          <CardBody className="space-y-4">
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={DEPARTMENT_DISTRIBUTION_DATA}
                    dataKey="patients"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={3}
                  >
                    {DEPARTMENT_DISTRIBUTION_DATA.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {DEPARTMENT_DISTRIBUTION_DATA.map((d) => (
                <div key={d.name} className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs">
                  <span className="flex items-center gap-1.5 text-slate-600 truncate">
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                    {d.name}
                  </span>
                  <span className="font-semibold text-slate-900">{d.patients}</span>
                </div>
              ))}
            </div>

            {/* Bed Occupancy Bar */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">Hospital Bed Occupancy</span>
                <span className="font-bold text-[#0F9D8A]">{bedOccupancyPct}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-[#0F9D8A] transition-all"
                  style={{ width: `${bedOccupancyPct}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                {occupiedBeds} occupied · {availableBeds} available · {beds.filter((b) => b.status === "Maintenance").length} maintenance
              </p>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Secondary Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Patient Admissions & Appointment Trends" subtitle="Weekly inpatient flow vs outpatient visits" />
          <CardBody>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ADMISSION_TREND_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                  <Bar dataKey="admissions" name="Admissions" fill="#142D4E" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="discharges" name="Discharges" fill="#0F9D8A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Diagnostic Test Volume by Category"
            subtitle="Completed & in-progress lab and imaging studies"
            action={
              <Link href="/diagnostics" className="text-xs font-semibold text-[#0F9D8A] hover:underline">
                Open Lab Hub →
              </Link>
            }
          />
          <CardBody>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={DIAGNOSTIC_VOLUME_DATA} layout="vertical" margin={{ left: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="category" tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} width={90} />
                  <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                  <Bar dataKey="tests" name="Tests" fill="#0F9D8A" radius={[0, 6, 6, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Operational Tables & Alerts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Today's Appointments */}
        <Card className="xl:col-span-2">
          <CardHeader
            title="Today's Appointments"
            subtitle="Live outpatient & specialist schedule for Dec 08, 2026"
            action={
              <Link href="/appointments" className="text-xs font-semibold text-[#0F9D8A] hover:underline">
                View Calendar →
              </Link>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase text-slate-500">
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Doctor &amp; Dept</th>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {todaysAppointments.map((apt) => (
                  <tr key={apt.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      <Link href={`/patients/${apt.patientId}`} className="hover:text-[#0F9D8A] hover:underline">
                        {apt.patientName}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800">{apt.doctorName}</p>
                      <p className="text-[11px] text-slate-500">{apt.department}</p>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700">{apt.time}</td>
                    <td className="px-4 py-3 text-slate-600">{apt.type}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={apt.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Critical Alerts & Pending Diagnostic Reports */}
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Critical Clinical & System Alerts"
              action={<Badge variant="danger">{criticalAlerts.length} Active</Badge>}
            />
            <CardBody className="space-y-3">
              {criticalAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3"
                >
                  <AlertTriangle
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      alert.severity === "critical" ? "text-rose-600" : "text-amber-600"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900">{alert.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-600">{alert.message}</p>
                    <p className="mt-1 text-[10px] text-slate-400">{alert.timestamp}</p>
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Pending Diagnostic Reports"
              action={
                <Link href="/laboratory" className="text-xs font-semibold text-[#0F9D8A] hover:underline">
                  Workbench →
                </Link>
              }
            />
            <CardBody className="space-y-2.5">
              {diagnosticOrders.slice(0, 4).map((ord) => (
                <div key={ord.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 p-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900">{ord.patientName}</p>
                    <p className="truncate text-[11px] text-slate-500">
                      {ord.orderNumber} · {ord.testNames[0]}
                    </p>
                  </div>
                  <StatusBadge status={ord.status} />
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Recent Registrations & Recent Transactions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Recent Patient Registrations"
            action={
              <Link href="/patients" className="text-xs font-semibold text-[#0F9D8A] hover:underline">
                All Patients →
              </Link>
            }
          />
          <div className="divide-y divide-slate-100">
            {patients.slice(0, 5).map((pt) => (
              <Link
                key={pt.id}
                href={`/patients/${pt.id}`}
                className="flex items-center justify-between px-5 py-3 hover:bg-slate-50/70"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-900">{pt.fullName}</p>
                  <p className="text-[11px] text-slate-500">
                    {pt.id} · {pt.gender}, {pt.age}y · Blood {pt.bloodGroup}
                  </p>
                </div>
                <StatusBadge status={pt.status} />
              </Link>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Recent Financial Transactions"
            action={
              <Link href="/billing" className="text-xs font-semibold text-[#0F9D8A] hover:underline">
                All Invoices →
              </Link>
            }
          />
          <div className="divide-y divide-slate-100">
            {invoices.slice(0, 5).map((inv) => (
              <div key={inv.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-xs font-semibold text-slate-900">{inv.patientName}</p>
                  <p className="text-[11px] text-slate-500">
                    {inv.invoiceNo} · {inv.department} · {inv.date}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-900">{formatCurrency(inv.totalAmount)}</p>
                  <div className="mt-0.5">
                    <StatusBadge status={inv.status} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
