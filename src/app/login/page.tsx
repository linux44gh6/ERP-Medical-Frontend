"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, ArrowRight, CheckCircle2, Lock, Mail, ShieldCheck } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { ROLE_PERMISSIONS } from "@/data/rbac";
import { UserRole } from "@/types/erp";
import { cn } from "@/lib/utils";

const ROLES = Object.keys(ROLE_PERMISSIONS) as UserRole[];

export default function LoginPage() {
  const router = useRouter();
  const { loginAsRole } = useErp();
  const [selectedRole, setSelectedRole] = useState<UserRole>("Super Admin");
  const [email, setEmail] = useState("eleanor.vance@medcore.health");
  const [password, setPassword] = useState("••••••••••••");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginAsRole(selectedRole, email);
    router.push(ROLE_PERMISSIONS[selectedRole].defaultRoute);
  };

  return (
    <div className="flex min-h-screen bg-[#F5F7FA]">
      {/* Left Enterprise Brand Panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#142D4E] p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#0F9D8A]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-sky-500/15 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0F9D8A] shadow-lg">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight">MedCore Enterprise ERP</p>
            <p className="text-xs text-teal-300">Hospital · Diagnostic Center · Multi-Clinic SaaS</p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-teal-200 ring-1 ring-white/15">
            <ShieldCheck className="h-3.5 w-3.5" />
            HIPAA &amp; JCI Ready Healthcare Operations Platform
          </span>
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Unified clinical, laboratory, and financial intelligence.
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Streamline patient care from front-desk registration to OPD/IPD management, 14-stage
            diagnostic workflows, automated pharmacy inventory, and multi-branch billing — all governed
            by role-based access control.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            {[
              "25 Integrated Clinical & ERP Modules",
              "14-Step Lab & Pathology Workflow",
              "12 Granular RBAC User Roles",
              "Real-Time Bed & Pharmacy Telemetry",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 text-xs text-slate-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F9D8A]" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-400">
          <span>MedCore Healthcare Systems Inc.</span>
          <span>v4.2 Enterprise · 99.99% SLA</span>
        </div>
      </div>

      {/* Right Sign-In & Role Selector */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F9D8A] text-white">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-bold text-[#142D4E]">MedCore ERP</p>
              <p className="text-xs text-slate-500">Hospital &amp; Diagnostic Platform</p>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#142D4E]">Sign in to your workspace</h2>
            <p className="mt-1 text-xs text-slate-500">
              Enter your enterprise credentials or select a role below to launch a tailored RBAC workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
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
              <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-1">
                {ROLES.map((role) => (
                  <button
                    type="button"
                    key={role}
                    onClick={() => setSelectedRole(role)}
                    className={cn(
                      "rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition-all",
                      selectedRole === role
                        ? "border-[#0F9D8A] bg-[#E6F7F4] text-[#0C8272] ring-1 ring-[#0F9D8A]/30"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    {role}
                  </button>
                ))}
              </div>
              <p className="mt-2 rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-600">
                <strong className="text-slate-800">{selectedRole}:</strong>{" "}
                {ROLE_PERMISSIONS[selectedRole].description}
              </p>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F9D8A] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0C8272]"
            >
              Sign In as {selectedRole}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
