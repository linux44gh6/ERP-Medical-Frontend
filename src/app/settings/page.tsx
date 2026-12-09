"use client";

import React, { useState } from "react";
import { Building2, Plus, Save, Shield, Users } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { ROLE_PERMISSIONS } from "@/data/rbac";
import { UserRole } from "@/types/erp";

const ALL_ROLES = Object.keys(ROLE_PERMISSIONS) as UserRole[];

export default function SettingsPage() {
  const { settings, updateSettings, users, addUser, loginAsRole, currentUser } = useErp();
  const [tab, setTab] = useState<"hospital" | "users" | "rbac">("hospital");
  const [form, setForm] = useState(settings);
  const [addUserOpen, setAddUserOpen] = useState(false);

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "Doctor" as UserRole,
    department: "Internal Medicine",
    branch: "MedCore Flagship Hospital",
    status: "Active" as const,
  });

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    addUser(newUser);
    setAddUserOpen(false);
    setNewUser({
      name: "",
      email: "",
      role: "Doctor",
      department: "Internal Medicine",
      branch: "MedCore Flagship Hospital",
      status: "Active",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hospital Settings & RBAC Administration"
        subtitle="Configure enterprise hospital profile, tax & diagnostic defaults, user accounts, and 12-role permission governance"
      />

      <div className="flex flex-wrap gap-2">
        {[
          { id: "hospital", label: "Hospital Profile & Config", icon: Building2 },
          { id: "users", label: `User Management (${users.length})`, icon: Users },
          { id: "rbac", label: "Roles & Permission Matrix (12 Roles)", icon: Shield },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold ${
              tab === t.id
                ? "bg-[#142D4E] text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: HOSPITAL SETTINGS */}
      {tab === "hospital" && (
        <Card>
          <CardHeader title="Enterprise Hospital Configuration" subtitle="Used across printed diagnostic reports, patient invoices, and system headers" />
          <CardBody>
            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Hospital / Organization Name</label>
                  <input
                    value={form.hospitalName}
                    onChange={(e) => setForm({ ...form, hospitalName: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Accreditation Subtitle</label>
                  <input
                    value={form.accreditation}
                    onChange={(e) => setForm({ ...form, accreditation: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Official Email</label>
                  <input
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Primary Phone</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Headquarters Address</label>
                  <input
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Chief Pathologist / Lab Director</label>
                  <input
                    value={form.labDirector}
                    onChange={(e) => setForm({ ...form, labDirector: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Default Tax Rate (%)</label>
                  <input
                    type="number"
                    value={form.taxRate}
                    onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 border-t border-slate-100 pt-4 text-xs">
                <label className="flex items-center gap-2 font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.enableAutoSms}
                    onChange={(e) => setForm({ ...form, enableAutoSms: e.target.checked })}
                    className="accent-[#0F9D8A]"
                  />
                  Enable Automated Appointment SMS Reminders
                </label>
                <label className="flex items-center gap-2 font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.enableCriticalLabAlerts}
                    onChange={(e) => setForm({ ...form, enableCriticalLabAlerts: e.target.checked })}
                    className="accent-[#0F9D8A]"
                  />
                  Escalate Critical Abnormal Lab Results Instantly
                </label>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0C8272]"
                >
                  <Save className="h-4 w-4" />
                  Save Hospital Settings
                </button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {/* TAB 2: USER MANAGEMENT */}
      {tab === "users" && (
        <Card>
          <CardHeader
            title="Enterprise User Accounts"
            subtitle="Manage clinical, diagnostic, pharmacy, and administrative accounts"
            action={
              <button
                onClick={() => setAddUserOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0C8272]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add User
              </button>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Department &amp; Branch</th>
                  <th className="px-4 py-3">Last Login</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Impersonate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{u.name}</p>
                      <p className="text-[11px] text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="teal">{u.role}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-slate-800">{u.department}</p>
                      <p className="text-[11px] text-slate-500">{u.branch}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{u.lastLogin}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={u.status} />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => loginAsRole(u.role, u.email)}
                        disabled={currentUser.id === u.id}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-[#142D4E] hover:bg-slate-50 disabled:opacity-40"
                      >
                        {currentUser.id === u.id ? "Active" : "Switch To"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 3: 12-ROLE RBAC PERMISSION MATRIX */}
      {tab === "rbac" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {ALL_ROLES.map((role) => {
            const cfg = ROLE_PERMISSIONS[role];
            const isActive = currentUser.role === role;
            return (
              <Card key={role} className={`p-5 ${isActive ? "ring-2 ring-[#0F9D8A]" : ""}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#142D4E]">{role}</h3>
                    <p className="mt-1 text-xs text-slate-500">{cfg.description}</p>
                  </div>
                  <Badge variant={isActive ? "teal" : "neutral"}>
                    {cfg.allowedModules.length} modules
                  </Badge>
                </div>
                <div className="mt-3 flex flex-wrap gap-1">
                  {cfg.allowedModules.slice(0, 8).map((m) => (
                    <span
                      key={m}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                    >
                      {m}
                    </span>
                  ))}
                  {cfg.allowedModules.length > 8 && (
                    <span className="rounded-md bg-[#E6F7F4] px-2 py-0.5 text-[10px] font-semibold text-[#0C8272]">
                      +{cfg.allowedModules.length - 8} more
                    </span>
                  )}
                </div>
                <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
                  <button
                    onClick={() => loginAsRole(role)}
                    className="rounded-lg bg-[#142D4E] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#0E2038]"
                  >
                    {isActive ? "Currently Active Role" : `Preview as ${role}`}
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={addUserOpen} onClose={() => setAddUserOpen(false)} title="Create New ERP User">
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
              <input
                required
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Email *</label>
              <input
                type="email"
                required
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">RBAC Role *</label>
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value as UserRole })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                {ALL_ROLES.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Department *</label>
              <input
                required
                value={newUser.department}
                onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setAddUserOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0F9D8A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0C8272]"
            >
              Create Account
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
