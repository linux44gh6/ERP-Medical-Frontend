"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, ArrowRight, Building2, CheckCircle2, Lock, Mail, ShieldCheck } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { ROLE_PERMISSIONS } from "@/data/rbac";
import { UserRole } from "@/types/erp";
import { cn } from "@/lib/utils";

const ROLES = Object.keys(ROLE_PERMISSIONS) as UserRole[];

export default function LoginPage() {
  const router = useRouter();
  const { tenants, activeTenant, switchTenant, loginAsRole } = useErp();

  const [selectedTenantId, setSelectedTenantId] = useState<string>(activeTenant.id);
  const [selectedRole, setSelectedRole] = useState<UserRole>("Super Admin");
  const [email, setEmail] = useState("eleanor.vance@medcore.health");
  const [password, setPassword] = useState("••••••••••••");

  const chosenTenant = tenants.find((t) => t.id === selectedTenantId) || activeTenant;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTenantId !== activeTenant.id) {
      switchTenant(selectedTenantId);
    }
    loginAsRole(selectedRole, email);
    router.push(ROLE_PERMISSIONS[selectedRole].defaultRoute);
  };

  return (
    <div className="flex min-h-screen bg-[#F6F8FB]">
      {/* Left Enterprise Brand Panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#142D4E] p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#0F9D8A]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-sky-500/15 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0F9D8A] shadow-lg">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight">MedCore Cloud ERP</p>
            <p className="text-xs text-teal-300">Multi-Tenant Hospital · Diagnostic · Clinic SaaS</p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-teal-200 ring-1 ring-white/15">
            <ShieldCheck className="h-3.5 w-3.5" />
            Multi-Tenant Isolated Workspaces · HIPAA Ready
          </span>
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            One cloud platform powering Hospitals, Diagnostic Labs &amp; Clinics.
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Select your organization workspace to sign in — each hospital, clinic, or diagnostic center
            runs with its own isolated tenant configuration, enabled modules, branded reports, IP-PBX
            calling, and SMS gateway.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            {[
              "Multi-Tenant Organization Isolation",
              "14-Step Lab & A4 Print Reports",
              "12 Granular RBAC User Roles",
              "Built-in IP-PBX Calling & Bulk SMS",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 text-xs text-slate-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F9D8A]" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-400">
          <span>MedCore Healthcare Cloud Systems</span>
          <span>v4.5 Multi-Tenant SaaS</span>
        </div>
      </div>

      {/* Right Sign-In & Tenant Selector */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-5">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F9D8A] text-white">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-bold text-[#142D4E]">MedCore Cloud ERP</p>
              <p className="text-xs text-slate-500">Multi-Tenant Healthcare SaaS</p>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#142D4E]">Sign in to your workspace</h2>
            <p className="mt-1 text-xs text-slate-500">
              Choose your Hospital, Clinic, or Diagnostic Center tenant and enter your credentials.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {/* Multi-Tenant Workspace Selector */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Organization Workspace (Tenant)
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0F9D8A]" />
                <select
                  value={selectedTenantId}
                  onChange={(e) => setSelectedTenantId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs font-semibold text-[#142D4E] focus:border-[#0F9D8A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F9D8A]/15"
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.facilityType} · {t.plan})
                    </option>
                  ))}
                </select>
              </div>
              <p className="mt-1 font-mono text-[11px] text-slate-400">
                Workspace URL: <span className="text-[#0B7D6E]">{chosenTenant.slug}.medcore.health</span>
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Work Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs text-slate-900 focus:border-[#0F9D8A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F9D8A]/15"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">Password</label>
                <span className="text-[11px] font-medium text-[#0F9D8A]">SSO Enabled</span>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs text-slate-900 focus:border-[#0F9D8A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F9D8A]/15"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-700">
                Select Workspace Role (RBAC Access)
              </label>
              <div className="grid max-h-40 grid-cols-2 gap-1.5 overflow-y-auto pr-1 modal-scroll">
                {ROLES.map((role) => (
                  <button
                    type="button"
                    key={role}
                    onClick={() => setSelectedRole(role)}
                    className={cn(
                      "rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-medium transition-all",
                      selectedRole === role
                        ? "border-[#0F9D8A] bg-[#E6F7F4] text-[#0B7D6E] ring-1 ring-[#0F9D8A]/30"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F9D8A] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0B7D6E]"
            >
              Sign In to {chosenTenant.name.split(" ")[0]}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* SaaS Onboarding Callout */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 text-center shadow-2xs">
            <p className="text-xs text-slate-600">
              Want to onboard your own <strong>Hospital, Diagnostic Center, or Clinic</strong>?
            </p>
            <Link
              href="/signup"
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#0F9D8A] hover:underline"
            >
              Create a New Organization Workspace (14-Day Free Trial)
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
