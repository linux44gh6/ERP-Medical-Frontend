"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Globe,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PLAN_CATALOG } from "@/data/tenants";
import { SubscriptionPlan, TenantFacilityType } from "@/types/erp";
import { cn } from "@/lib/utils";

const FACILITY_TYPES: TenantFacilityType[] = [
  "Hospital",
  "Diagnostic Center",
  "Clinic",
  "Integrated Healthcare Network",
];

const PLANS: SubscriptionPlan[] = ["Clinic Starter", "Diagnostic Pro", "Hospital Enterprise"];

export default function TenantSignupPage() {
  const router = useRouter();
  const { registerTenantOrganization } = useErp();

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Organization
  const [orgName, setOrgName] = useState("");
  const [slug, setSlug] = useState("");
  const [facilityType, setFacilityType] = useState<TenantFacilityType>("Hospital");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [bedCapacity, setBedCapacity] = useState(50);

  // Step 2: Plan
  const [plan, setPlan] = useState<SubscriptionPlan>("Hospital Enterprise");

  // Step 3: Admin Account
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const handleOrgNameChange = (val: string) => {
    setOrgName(val);
    const autoSlug = val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 28);
    setSlug(autoSlug);
  };

  const handleFacilityChange = (type: TenantFacilityType) => {
    setFacilityType(type);
    if (type === "Clinic") setPlan("Clinic Starter");
    else if (type === "Diagnostic Center") setPlan("Diagnostic Pro");
    else setPlan("Hospital Enterprise");
  };

  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const handleFinishSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    registerTenantOrganization({
      name: orgName,
      slug: slug || "medcore-tenant",
      facilityType,
      plan,
      adminName,
      adminEmail,
      phone,
      city,
      address,
      bedCapacity: facilityType === "Diagnostic Center" ? 0 : bedCapacity,
    });
    router.push("/");
  };

  return (
    <div className="flex min-h-screen bg-[#F6F8FB]">
      {/* Left Multi-Tenant SaaS Brand Panel */}
      <div className="relative hidden w-[42%] flex-col justify-between overflow-hidden bg-[#142D4E] p-10 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#0F9D8A]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-sky-500/15 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0F9D8A] shadow-lg">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight">MedCore Cloud ERP</p>
            <p className="text-xs text-teal-300">Multi-Tenant Healthcare SaaS Platform</p>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-teal-200 ring-1 ring-white/15">
            <Sparkles className="h-3.5 w-3.5" />
            14-Day Free Enterprise Trial · Zero Setup Fee
          </span>
          <h1 className="text-3xl font-bold leading-tight tracking-tight">
            Launch your dedicated Hospital, Clinic, or Diagnostic workspace in 60 seconds.
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Every onboarded facility receives an isolated tenant workspace, custom subdomain, branded A4
            diagnostic reports &amp; invoices, role-based access control, IP calling, and SMS automation.
          </p>

          <div className="space-y-3 pt-2">
            {[
              "Isolated tenant database & custom workspace URL",
              "Modular plans for Clinics, Diagnostic Labs & Hospitals",
              "Automatic letterhead branding on reports & invoices",
              "Instant RBAC setup across 12 clinical & admin roles",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5 text-xs text-slate-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F9D8A]" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#0F9D8A]" />
            HIPAA &amp; ISO 27001 Compliant Cloud
          </span>
          <span>99.99% Multi-Tenant SLA</span>
        </div>
      </div>

      {/* Right Onboarding Wizard */}
      <div className="flex flex-1 flex-col justify-center p-5 sm:p-10">
        <div className="mx-auto w-full max-w-2xl space-y-6">
          {/* Top Bar */}
          <div className="flex items-center justify-between">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#142D4E]"
            >
              <ArrowLeft className="h-4 w-4" />
              Already have a workspace? Sign in
            </Link>
            <span className="rounded-full bg-[#E6F7F4] px-3 py-1 text-xs font-semibold text-[#0B7D6E]">
              Step {step} of 3
            </span>
          </div>

          {/* Stepper Indicator */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { n: 1, label: "1. Organization" },
              { n: 2, label: "2. SaaS Plan" },
              { n: 3, label: "3. Admin Account" },
            ].map((s) => (
              <div
                key={s.n}
                className={cn(
                  "rounded-xl border px-3 py-2 text-center text-xs font-semibold transition-all",
                  step === s.n
                    ? "border-[#0F9D8A] bg-[#E6F7F4] text-[#0B7D6E]"
                    : step > s.n
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-white text-slate-400"
                )}
              >
                {step > s.n ? `✓ ${s.label}` : s.label}
              </div>
            ))}
          </div>

          {/* STEP 1: ORGANIZATION DETAILS */}
          {step === 1 && (
            <form
              onSubmit={handleStep1Next}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7"
            >
              <div>
                <h2 className="text-xl font-bold text-[#142D4E]">Register Your Healthcare Facility</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Set up your isolated tenant organization and workspace URL.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Hospital / Clinic / Diagnostic Center Name *
                  </label>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      required
                      value={orgName}
                      onChange={(e) => handleOrgNameChange(e.target.value)}
                      placeholder="e.g., GreenLife General Hospital & Diagnostics"
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-xs focus:border-[#0F9D8A] focus:outline-none focus:ring-2 focus:ring-[#0F9D8A]/15"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Dedicated Tenant Workspace URL *
                  </label>
                  <div className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 focus-within:border-[#0F9D8A] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0F9D8A]/15">
                    <span className="pl-3 text-slate-400">
                      <Globe className="h-4 w-4" />
                    </span>
                    <input
                      required
                      value={slug}
                      onChange={(e) =>
                        setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
                      }
                      placeholder="greenlife-hospital"
                      className="flex-1 bg-transparent px-2.5 py-2.5 font-mono text-xs font-semibold text-[#142D4E] focus:outline-none"
                    />
                    <span className="border-l border-slate-200 bg-slate-100 px-3 py-2.5 font-mono text-xs text-slate-500">
                      .medcore.health
                    </span>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Facility Type *</label>
                  <select
                    value={facilityType}
                    onChange={(e) => handleFacilityChange(e.target.value as TenantFacilityType)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs focus:border-[#0F9D8A] focus:outline-none"
                  >
                    {FACILITY_TYPES.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Official Phone *</label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 800-9900"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs focus:border-[#0F9D8A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">City / Region *</label>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., Dhaka / Boston, MA"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs focus:border-[#0F9D8A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Bed Capacity {facilityType === "Diagnostic Center" ? "(Optional)" : ""}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={bedCapacity}
                    onChange={(e) => setBedCapacity(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs focus:border-[#0F9D8A] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Full Street Address (Used on Reports &amp; Invoices) *
                  </label>
                  <input
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Road / Medical Boulevard, City"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs focus:border-[#0F9D8A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F9D8A] px-6 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#0B7D6E]"
                >
                  Continue to Plan Selection
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: SAAS PLAN SELECTION */}
          {step === 2 && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
              <div>
                <h2 className="text-xl font-bold text-[#142D4E]">Choose Your Subscription Plan</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Start with a 14-day free trial. Upgrade or customize active modules anytime.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {PLANS.map((pName) => {
                  const cfg = PLAN_CATALOG[pName];
                  const selected = plan === pName;
                  return (
                    <button
                      type="button"
                      key={pName}
                      onClick={() => setPlan(pName)}
                      className={cn(
                        "rounded-xl border p-4 text-left transition-all",
                        selected
                          ? "border-[#0F9D8A] bg-[#E6F7F4]/55 ring-2 ring-[#0F9D8A]/25"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      )}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-[#142D4E]">{pName}</p>
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                              {cfg.highlight}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500">{cfg.tagline}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-extrabold text-[#0B7D6E]">
                            ${cfg.price}
                            <span className="text-[11px] font-medium text-slate-400">/mo</span>
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {cfg.features.map((f) => (
                          <span key={f} className="inline-flex items-center gap-1.5 text-[11px] text-slate-700">
                            <Check className="h-3.5 w-3.5 shrink-0 text-[#0F9D8A]" />
                            {f}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F9D8A] px-6 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#0B7D6E]"
                >
                  Continue to Admin Setup
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PRIMARY ADMIN ACCOUNT */}
          {step === 3 && (
            <form
              onSubmit={handleFinishSignup}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7"
            >
              <div>
                <h2 className="text-xl font-bold text-[#142D4E]">Create Tenant Administrator Account</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Workspace: <strong className="font-mono text-[#0B7D6E]">{slug || "clinic"}.medcore.health</strong> ·{" "}
                  <strong>{plan}</strong>
                </p>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Admin Full Name *</label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      required
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      placeholder="e.g., Dr. Mahmudul Hasan"
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-xs focus:border-[#0F9D8A] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Admin Work Email *</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="admin@yourhospital.health"
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-xs focus:border-[#0F9D8A] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Password *</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-xs focus:border-[#0F9D8A] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Confirm Password *</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-xs focus:border-[#0F9D8A] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F9D8A] px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#0B7D6E]"
                >
                  Launch Tenant Workspace
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
