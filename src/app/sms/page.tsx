"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  MessageSquare,
  Save,
  Send,
  Server,
  Users,
} from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader, StatCard } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { CallContactType, SmsGatewayConfig } from "@/types/erp";
import { exportToCsv } from "@/lib/utils";

const SMS_TEMPLATES = [
  {
    name: "Appointment Reminder",
    body: "Dear {name}, this is a reminder for your upcoming appointment at MedCore Hospital. Please arrive 15 mins prior.",
  },
  {
    name: "Diagnostic Report Ready",
    body: "Dear {name}, your laboratory diagnostic report is approved and ready for collection at Central Diagnostic Hub.",
  },
  {
    name: "Prescription Ready",
    body: "Dear {name}, your prescribed medications are ready for pickup at MedCore Main Pharmacy.",
  },
  {
    name: "Nursing / Staff Shift Alert",
    body: "Hi {name}, your weekly shift roster has been updated. Please check MedCore ERP for your assigned ward & timing.",
  },
  {
    name: "Emergency / Urgent Notice",
    body: "URGENT: Hi {name}, please report to MedCore Hospital Command Desk immediately regarding an urgent clinical update.",
  },
];

export default function SmsCenterPage() {
  const {
    patients,
    doctors,
    nurses,
    staff,
    smsConfig,
    updateSmsConfig,
    smsLogs,
    sendSms,
    sendBulkSms,
  } = useErp();

  const [gatewayForm, setGatewayForm] = useState<SmsGatewayConfig>(smsConfig);
  const [composeMode, setComposeMode] = useState<"single" | "bulk">("single");

  // Single SMS state
  const [recipientType, setRecipientType] = useState<CallContactType>("Patient");
  const [selectedContactId, setSelectedContactId] = useState<string>("");
  const [customPhone, setCustomPhone] = useState("");
  const [customName, setCustomName] = useState("");

  // Bulk SMS state
  const [bulkGroup, setBulkGroup] = useState<
    "all_patients" | "admitted_patients" | "all_doctors" | "all_nurses" | "all_staff"
  >("all_patients");

  const [templateName, setTemplateName] = useState("Custom");
  const [message, setMessage] = useState("");

  const contactsForType = useMemo(() => {
    if (recipientType === "Patient") {
      return patients.map((p) => ({ id: p.id, name: p.fullName, phone: p.phone, sub: p.id }));
    }
    if (recipientType === "Doctor") {
      return doctors.map((d) => ({ id: d.id, name: d.name, phone: d.phone, sub: d.department }));
    }
    if (recipientType === "Nurse") {
      return nurses.map((n) => ({ id: n.id, name: n.name, phone: n.phone, sub: n.ward }));
    }
    if (recipientType === "Staff") {
      return staff.map((s) => ({ id: s.id, name: s.name, phone: s.phone, sub: s.role }));
    }
    return [];
  }, [recipientType, patients, doctors, nurses, staff]);

  const bulkRecipients = useMemo(() => {
    if (bulkGroup === "all_patients") {
      return patients.map((p) => ({ name: p.fullName, type: "Patient" as CallContactType, phone: p.phone }));
    }
    if (bulkGroup === "admitted_patients") {
      return patients
        .filter((p) => p.status === "Admitted" || p.status === "Critical")
        .map((p) => ({ name: p.fullName, type: "Patient" as CallContactType, phone: p.phone }));
    }
    if (bulkGroup === "all_doctors") {
      return doctors.map((d) => ({ name: d.name, type: "Doctor" as CallContactType, phone: d.phone }));
    }
    if (bulkGroup === "all_nurses") {
      return nurses.map((n) => ({ name: n.name, type: "Nurse" as CallContactType, phone: n.phone }));
    }
    return staff.map((s) => ({ name: s.name, type: "Staff" as CallContactType, phone: s.phone }));
  }, [bulkGroup, patients, doctors, nurses, staff]);

  const segments = Math.max(1, Math.ceil(message.length / 160));

  const handleSaveGateway = (e: React.FormEvent) => {
    e.preventDefault();
    updateSmsConfig(gatewayForm);
  };

  const handleSendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    if (composeMode === "bulk") {
      if (bulkRecipients.length === 0) return;
      sendBulkSms({
        recipients: bulkRecipients,
        message: message.trim(),
        templateName,
      });
      setMessage("");
      return;
    }

    if (recipientType === "External") {
      if (!customPhone.trim()) return;
      sendSms({
        recipientName: customName.trim() || "External Recipient",
        recipientType: "External",
        phoneNumber: customPhone.trim(),
        message: message.trim().replace(/\{name\}/gi, customName.trim() || "Valued Patient"),
        templateName,
      });
      setMessage("");
      return;
    }

    const picked = contactsForType.find((c) => c.id === selectedContactId) || contactsForType[0];
    if (!picked) return;
    sendSms({
      recipientName: picked.name,
      recipientType,
      phoneNumber: picked.phone,
      message: message.trim().replace(/\{name\}/gi, picked.name),
      templateName,
    });
    setMessage("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="SMS & Bulk Messaging Center"
        subtitle="Send instant SMS notifications, clinical templates, and bulk broadcasts to Patients, Doctors, Nurses, and Staff"
        badge={
          <Badge variant={smsConfig.enabled && smsConfig.apiUrl ? "success" : "teal"} dot>
            {smsConfig.enabled && smsConfig.apiUrl
              ? `Live: ${smsConfig.provider}`
              : `Sender ID: ${smsConfig.senderId}`}
          </Badge>
        }
        actions={
          <button
            onClick={() => exportToCsv("medcore-sms-logs", smsLogs as unknown as Record<string, unknown>[])}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export SMS Log
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total SMS Sent" value={smsLogs.length} icon={MessageSquare} accent="teal" />
        <StatCard
          label="Delivered"
          value={smsLogs.filter((l) => l.status === "Delivered").length}
          trend="100% rate"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          label="Reachable Contacts"
          value={patients.length + doctors.length + nurses.length + staff.length}
          subtext="Patients & Hospital Staff"
          icon={Users}
          accent="navy"
        />
        <StatCard
          label="Active Gateway"
          value={smsConfig.senderId}
          subtext={smsConfig.provider}
          icon={Server}
          accent="sky"
        />
      </div>

      {/* SMS Gateway Configuration */}
      <Card>
        <CardHeader
          title="SMS Gateway API Configuration"
          subtitle="Connect Twilio, BulkSMS BD, SSL Wireless, Vonage, or any custom HTTP SMS Gateway API"
          action={
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#142D4E]">
              <input
                type="checkbox"
                checked={gatewayForm.enabled}
                onChange={(e) => setGatewayForm({ ...gatewayForm, enabled: e.target.checked })}
                className="h-4 w-4 rounded accent-[#0F9D8A]"
              />
              Enable Live Gateway Dispatch
            </label>
          }
        />
        <CardBody>
          <form onSubmit={handleSaveGateway} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">SMS Provider</label>
              <select
                value={gatewayForm.provider}
                onChange={(e) =>
                  setGatewayForm({ ...gatewayForm, provider: e.target.value as SmsGatewayConfig["provider"] })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              >
                <option>Custom HTTP Gateway</option>
                <option>Twilio</option>
                <option>BulkSMS BD</option>
                <option>SSL Wireless</option>
                <option>Vonage</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Gateway API URL</label>
              <input
                type="text"
                value={gatewayForm.apiUrl}
                onChange={(e) => setGatewayForm({ ...gatewayForm, apiUrl: e.target.value })}
                placeholder="https://api.sms-provider.com/send"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">API Key / Token</label>
              <input
                type="password"
                value={gatewayForm.apiKey}
                onChange={(e) => setGatewayForm({ ...gatewayForm, apiKey: e.target.value })}
                placeholder="••••••••••••"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Sender ID</label>
              <input
                type="text"
                value={gatewayForm.senderId}
                onChange={(e) => setGatewayForm({ ...gatewayForm, senderId: e.target.value })}
                placeholder="MedCoreERP"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#142D4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0E2038]"
              >
                <Save className="h-3.5 w-3.5" />
                Save Gateway
              </button>
            </div>
          </form>
        </CardBody>
      </Card>

      {/* Composer + Templates */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Compose SMS Message"
            subtitle="Use {name} in your text to personalize messages automatically"
            action={
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setComposeMode("single")}
                  className={`rounded-md px-3 py-1 font-semibold ${
                    composeMode === "single" ? "bg-[#142D4E] text-white" : "text-slate-600"
                  }`}
                >
                  Single SMS
                </button>
                <button
                  type="button"
                  onClick={() => setComposeMode("bulk")}
                  className={`rounded-md px-3 py-1 font-semibold ${
                    composeMode === "bulk" ? "bg-[#142D4E] text-white" : "text-slate-600"
                  }`}
                >
                  Bulk Broadcast
                </button>
              </div>
            }
          />
          <CardBody>
            <form onSubmit={handleSendSubmit} className="space-y-4">
              {composeMode === "single" ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Recipient Type</label>
                    <select
                      value={recipientType}
                      onChange={(e) => {
                        setRecipientType(e.target.value as CallContactType);
                        setSelectedContactId("");
                      }}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
                    >
                      <option value="Patient">Patient</option>
                      <option value="Doctor">Doctor</option>
                      <option value="Nurse">Nurse</option>
                      <option value="Staff">Staff / Employee</option>
                      <option value="External">Custom Phone Number</option>
                    </select>
                  </div>

                  {recipientType === "External" ? (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">Name</label>
                        <input
                          value={customName}
                          onChange={(e) => setCustomName(e.target.value)}
                          placeholder="Recipient name"
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">Phone *</label>
                        <input
                          required
                          value={customPhone}
                          onChange={(e) => setCustomPhone(e.target.value)}
                          placeholder="+1 (555) ..."
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Select {recipientType}</label>
                      <select
                        value={selectedContactId || contactsForType[0]?.id || ""}
                        onChange={(e) => setSelectedContactId(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
                      >
                        {contactsForType.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} — {c.phone} ({c.sub})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Select Broadcast Audience Group
                  </label>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <select
                      value={bulkGroup}
                      onChange={(e) => setBulkGroup(e.target.value as typeof bulkGroup)}
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
                    >
                      <option value="all_patients">All Registered Patients ({patients.length})</option>
                      <option value="admitted_patients">
                        Admitted / Critical IPD Patients ({patients.filter((p) => p.status === "Admitted" || p.status === "Critical").length})
                      </option>
                      <option value="all_doctors">All Physicians &amp; Specialists ({doctors.length})</option>
                      <option value="all_nurses">All Registered Nurses ({nurses.length})</option>
                      <option value="all_staff">All Hospital Staff ({staff.length})</option>
                    </select>
                    <Badge variant="teal">{bulkRecipients.length} recipients selected</Badge>
                  </div>
                </div>
              )}

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">Message Text *</label>
                  <span className="font-mono text-[11px] text-slate-500">
                    {message.length} chars · {segments} SMS segment{segments > 1 ? "s" : ""}
                  </span>
                </div>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Dear {name}, write your message or pick a clinical template on the right..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:border-[#0F9D8A] focus:outline-none focus:ring-2 focus:ring-[#0F9D8A]/15"
                />
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-[11px] text-slate-500">
                  Template: <strong className="text-slate-700">{templateName}</strong>
                </span>
                <button
                  type="submit"
                  disabled={!message.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F9D8A] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#0B7D6E] disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" />
                  {composeMode === "bulk"
                    ? `Send Bulk SMS (${bulkRecipients.length})`
                    : "Send SMS Now"}
                </button>
              </div>
            </form>
          </CardBody>
        </Card>

        {/* Healthcare SMS Templates Sidebar */}
        <Card className="h-fit">
          <CardHeader title="Clinical SMS Templates" subtitle="Click any template to insert" />
          <CardBody className="space-y-2.5">
            {SMS_TEMPLATES.map((tpl) => (
              <button
                type="button"
                key={tpl.name}
                onClick={() => {
                  setTemplateName(tpl.name);
                  setMessage(tpl.body);
                }}
                className="w-full rounded-xl border border-slate-200/80 bg-white p-3 text-left transition-all hover:border-[#0F9D8A] hover:bg-[#E6F7F4]/40"
              >
                <p className="text-xs font-bold text-[#142D4E]">{tpl.name}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500 line-clamp-2">{tpl.body}</p>
              </button>
            ))}
          </CardBody>
        </Card>
      </div>

      {/* SMS Delivery Log */}
      <Card>
        <CardHeader title="SMS Delivery History & Audit Log" subtitle="Recent outgoing messages across all hospital modules" />
        <div className="smooth-scroll overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Recipient</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Message</th>
                <th className="px-4 py-3">Sent By &amp; Time</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {smsLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">{log.recipientName}</td>
                  <td className="px-4 py-3">
                    <Badge variant="navy">{log.recipientType}</Badge>
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-700 whitespace-nowrap">{log.phoneNumber}</td>
                  <td className="max-w-md px-4 py-3 text-slate-600">{log.message}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-500">
                    <p className="font-medium text-slate-700">{log.sentBy}</p>
                    <p className="text-[11px]">{log.timestamp}</p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={log.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
