"use client";

import React from "react";
import { ArrowDownRight, ArrowUpRight, DollarSign, Landmark } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader, StatCard } from "@/components/ui/Card";
import { REVENUE_CHART_DATA } from "@/data/mockData";
import { formatCompactCurrency, formatCurrency } from "@/lib/utils";

export default function AccountsPage() {
  const totalIncome = REVENUE_CHART_DATA.reduce(
    (s, r) => s + r.opd + r.ipd + r.diagnostics + r.pharmacy,
    0
  );
  const totalExpenses = REVENUE_CHART_DATA.reduce((s, r) => s + r.expenses, 0);
  const netProfit = totalIncome - totalExpenses;

  const chartData = REVENUE_CHART_DATA.map((r) => ({
    month: r.month,
    revenue: r.opd + r.ipd + r.diagnostics + r.pharmacy,
    expenses: r.expenses,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accounts & Hospital Finance"
        subtitle="General ledger summary, P&L performance, departmental cost centers, and cashflow oversight"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Gross Revenue (6M)" value={formatCompactCurrency(totalIncome)} trend="+14.6%" icon={DollarSign} accent="teal" />
        <StatCard label="Operating Expenses" value={formatCompactCurrency(totalExpenses)} trend="+4.1%" trendPositive={false} icon={ArrowDownRight} accent="rose" />
        <StatCard label="Net Operating Margin" value={formatCompactCurrency(netProfit)} trend="32.4%" icon={ArrowUpRight} accent="emerald" />
        <StatCard label="Cash & Equivalents" value="$1.42M" icon={Landmark} accent="navy" />
      </div>

      <Card>
        <CardHeader title="Revenue vs Operating Expenses" subtitle="Six-month consolidated financial statement" />
        <CardBody>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip formatter={(val: number) => formatCurrency(val)} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                <Bar dataKey="revenue" name="Total Revenue" fill="#0F9D8A" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expenses" name="Operating Expenses" fill="#142D4E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
