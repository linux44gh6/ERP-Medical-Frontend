"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  DollarSign,
  Globe,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader, StatCard } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { SubscriptionPlan, TenantOrganization } from "@/types/erp";
import { formatCurrency } from "@/lib/utils";

const PLANS: SubscriptionPlan[] = ["Clinic Starter", "Diagnostic Pro", "Hospital Enterprise"];

export default function TenantsPage() {
  const router = useRouter();
  const { tenants, activeTenant, switchTenant, updateTenantStatus, upgradeTenantPlan } = useErp();

  const totalMrr = tenants
    .filter((t) => t.status !== "Suspended")
    .reduce((sum, t) => sum + t.monthlyFee, 0);
  const totalUsers = tenants.reduce((sum, t) => sum + t.activeUsers, 0);
  const activeCount = tenants.filter((t) => t.status === "Active").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Multi-Tenant SaaS Organizations"
        subtitle="Manage onboarded Hospitals, Diagnostic Centers, and Clinics — control subscription plans, module entitlements, and workspace access"
        badge={<Badge variant="navy">SaaS Platform Console</Badge>}
        actions={
          <Link
            href="/signup"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#0B7D6E]"
          >
            <Plus className="h-4 w-4" />
            Onboard New Organization
          </Link>
        }
      />

      {/* SaaS Platform KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Tenants" value={tenants.length} subtext={`${activeCount} active · ${tenants.filter((t) => t.status === "Trial").length} trial`} icon={Building2} accent="navy" />
        <StatCard label="Monthly Recurring Rev (MRR)" value={formatCurrency(totalMrr)} trend="+22.4%" icon={DollarSign} accent="teal" />
        <StatCard label="Provisioned Cloud Users" value={totalUsers} icon={Users} accent="sky" />
        <StatCard label="Active Workspace" value={activeTenant.slug} subtext={activeTenant.plan} icon={Globe} accent="emerald" />
      </div>

      {/* Tenant Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {tenants.map((t) => {
          const isCurrent = t.id === activeTenant.id;
          return (
            <Card
              key={t.id}
              className={`flex flex-col justify-between p-5 transition-all ${
                isCurrent ? "ring-2 ring-[#0F9D8A]" : ""
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="navy">{t.facilityType}</Badge>
                      <StatusBadge status={t.status === "Trial" ? "Pending" : t.status === "Suspended" ? "Cancelled" : "Active"} />
                    </div>
                    <h3 className="mt-2.5 text-base font-bold text-[#142D4E]">{t.name}</h3>
                    <p className="font-mono text-[11px] font-medium text-[#0B7D6E]">
                      {t.slug}.medcore.health
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-extrabold text-[#142D4E]">${t.monthlyFee}</p>
                    <p className="text-[10px] text-slate-400">/month</p>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                  <p>
                    <strong className="text-slate-800">Admin:</strong> {t.adminName} ({t.adminEmail})
                  </p>
                  <p>
                    <strong className="text-slate-800">Location:</strong> {t.city} · {t.phone}
                  </p>
                  <p>
                    <strong className="text-slate-800">Modules Enabled:</strong>{" "}
                    <span className="font-bold text-[#0B7D6E]">{t.enabledModules.length} modules</span> ·{" "}
                    {t.activeUsers} users
                  </p>
                </div>

                {/* Plan & Status Controls */}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold uppercase text-slate-400">
                      Subscription Plan
                    </label>
                    <select
                      value={t.plan}
                      onChange={(e) => upgradeTenantPlan(t.id, e.target.value as SubscriptionPlan)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#0F9D8A] focus:outline-none"
                    >
                      {PLANS.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold uppercase text-slate-400">
                      Tenant Status
                    </label>
                    <select
                      value={t.status}
                      onChange={(e) =>
                        updateTenantStatus(t.id, e.target.value as TenantOrganization["status"])
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#0F9D8A] focus:outline-none"
                    >
                      <option value="Active">Active</option>
                      <option value="Trial">Trial</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                <span className="text-[11px] text-slate-400">Created {t.createdAt}</span>
                {isCurrent ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F9D8A]">
                    <CheckCircle2 className="h-4 w-4" />
                    Current Workspace
                  </span>
                ) : (
                  <button
                    onClick={() => {
                      switchTenant(t.id);
                      router.push("/");
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#142D4E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0E2038]"
                  >
                    Enter Workspace
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Architecture Info Note */}
      <Card>
        <CardHeader
          title="Multi-Tenant Isolation & Entitlements"
          subtitle="How MedCore Cloud serves Hospitals, Diagnostic Centers, and Clinics from a single SaaS platform"
        />
        <CardBody className="grid grid-cols-1 gap-4 text-xs text-slate-600 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="flex items-center gap-1.5 font-bold text-[#142D4E]">
              <Sparkles className="h-4 w-4 text-[#0F9D8A]" />
              Plan-Based Module Gating
            </p>
            <p className="mt-1.5 leading-relaxed">
              Switching to a <strong>Diagnostic Pro</strong> or <strong>Clinic Starter</strong> tenant
              automatically tailors the sidebar navigation and enabled modules to that organization&apos;s plan.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="flex items-center gap-1.5 font-bold text-[#142D4E]">
              <Building2 className="h-4 w-4 text-[#0F9D8A]" />
              Per-Tenant White-Labeling
            </p>
            <p className="mt-1.5 leading-relaxed">
              Each organization&apos;s name, address, and contact info automatically populate their A4
              Diagnostic Reports, Patient Invoices, and workspace letterhead.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="flex items-center gap-1.5 font-bold text-[#142D4E]">
              <Globe className="h-4 w-4 text-[#0F9D8A]" />
              Self-Serve Onboarding
            </p>
            <p className="mt-1.5 leading-relaxed">
              New hospitals and clinics can self-register at <code>/signup</code> with a custom subdomain,
              subscription tier, and instant admin workspace provisioning.
            </p>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
