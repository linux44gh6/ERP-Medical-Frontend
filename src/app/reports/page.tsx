"use client";

import React, { useState } from "react";
import { BarChart3, Download, TrendingUp, Users, FlaskConical, BedDouble } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader, StatCard } from "@/components/ui/Card";
import {
  ADMISSION_TREND_DATA,
  DEPARTMENT_DISTRIBUTION_DATA,
  DIAGNOSTIC_VOLUME_DATA,
  REVENUE_CHART_DATA,
} from "@/data/mockData";
import { exportToCsv, formatCompactCurrency, formatCurrency } from "@/lib/utils";

export default function ReportsPage() {
  const { doctors, beds } = useErp();
  const [dateRange, setDateRange] = useState("Last 6 Months");

  const totalRev = REVENUE_CHART_DATA.reduce(
    (s, r) => s + r.opd + r.ipd + r.diagnostics + r.pharmacy,
    0
  );
  const totalExp = REVENUE_CHART_DATA.reduce((s, r) => s + r.expenses, 0);
  const occupancy = Math.round(
    (beds.filter((b) => b.status === "Occupied").length / Math.max(1, beds.length)) * 100
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Executive Analytics"
        subtitle="Interactive clinical, diagnostic, financial, pharmacy, and occupancy intelligence"
        actions={
          <>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700"
            >
              <option>Last 30 Days</option>
              <option>Last Quarter</option>
              <option>Last 6 Months</option>
              <option>Full Year 2026</option>
            </select>
            <button
              onClick={() => exportToCsv("medcore-financial-analytics", REVENUE_CHART_DATA)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#142D4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0E2038]"
            >
              <Download className="h-3.5 w-3.5" />
              Export Report CSV
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={`Gross Revenue (${dateRange})`} value={formatCompactCurrency(totalRev)} trend="+14.6%" icon={TrendingUp} accent="teal" />
        <StatCard label="Net Operating Surplus" value={formatCompactCurrency(totalRev - totalExp)} trend="+18.2%" icon={BarChart3} accent="emerald" />
        <StatCard label="Diagnostic Tests Run" value={DIAGNOSTIC_VOLUME_DATA.reduce((s, d) => s + d.tests, 0)} trend="+9.4%" icon={FlaskConical} accent="sky" />
        <StatCard label="Avg Bed Occupancy" value={`${occupancy}%`} subtext="Target < 85%" icon={BedDouble} accent="navy" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Revenue vs Expenses Trend" subtitle={`Period: ${dateRange}`} />
          <CardBody>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={REVENUE_CHART_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                  <Tooltip formatter={(val: number) => formatCurrency(val)} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                  <Area type="monotone" dataKey="ipd" name="IPD" stroke="#142D4E" fill="#142D4E" fillOpacity={0.12} strokeWidth={2} />
                  <Area type="monotone" dataKey="diagnostics" name="Diagnostics" stroke="#0F9D8A" fill="#0F9D8A" fillOpacity={0.18} strokeWidth={2} />
                  <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#F43F5E" fill="none" strokeDasharray="4 4" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Appointment & Admission Volume" subtitle="Daily operational throughput" />
          <CardBody>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ADMISSION_TREND_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                  <Bar dataKey="appointments" name="Appointments" fill="#0F9D8A" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="admissions" name="IPD Admissions" fill="#142D4E" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Doctor & Department Performance Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Doctor Performance Summary" subtitle="Consultations completed & patient satisfaction" />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Doctor</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Consultations</th>
                  <th className="px-4 py-3">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {doctors.map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-3 font-semibold text-slate-900">{d.name}</td>
                    <td className="px-4 py-3 text-slate-600">{d.department}</td>
                    <td className="px-4 py-3 font-bold text-[#142D4E]">{d.completedConsultations.toLocaleString()}</td>
                    <td className="px-4 py-3 font-bold text-amber-600">★ {d.rating}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader title="Department Patient Load" subtitle="Active patient volume by specialty" />
          <CardBody className="space-y-3">
            {DEPARTMENT_DISTRIBUTION_DATA.map((d) => {
              const pct = Math.min(100, Math.round((d.patients / 550) * 100));
              return (
                <div key={d.name}>
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-800">{d.name}</span>
                    <span className="font-bold text-slate-900">{d.patients} patients</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: d.color }} />
                  </div>
                </div>
              );
            })}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
