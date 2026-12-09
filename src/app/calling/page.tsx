"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Delete,
  Phone,
  PhoneCall,
  PhoneOutgoing,
  Radio,
  Save,
  Search,
  Server,
} from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader, StatCard } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { CallContactType, VoipConfig } from "@/types/erp";

const DIAL_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];

function formatDuration(sec: number): string {
  if (sec <= 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function CallingCenterPage() {
  const {
    patients,
    doctors,
    nurses,
    staff,
    voipConfig,
    updateVoipConfig,
    callLogs,
    initiateCall,
    pushToast,
  } = useErp();

  const [category, setCategory] = useState<"All" | CallContactType>("All");
  const [search, setSearch] = useState("");
  const [dialInput, setDialInput] = useState("");
  const [ipForm, setIpForm] = useState<VoipConfig>(voipConfig);

  const unifiedContacts = useMemo(() => {
    const list: {
      id: string;
      name: string;
      type: CallContactType;
      phone: string;
      subtitle: string;
      status: string;
    }[] = [];

    patients.forEach((p) =>
      list.push({
        id: `pt-${p.id}`,
        name: p.fullName,
        type: "Patient",
        phone: p.phone,
        subtitle: `${p.id} · Blood ${p.bloodGroup}`,
        status: p.status,
      })
    );

    doctors.forEach((d) =>
      list.push({
        id: `doc-${d.id}`,
        name: d.name,
        type: "Doctor",
        phone: d.phone,
        subtitle: `${d.department} · ${d.specialization}`,
        status: d.availability,
      })
    );

    nurses.forEach((n) =>
      list.push({
        id: `nrs-${n.id}`,
        name: n.name,
        type: "Nurse",
        phone: n.phone,
        subtitle: `${n.ward} · ${n.shift} Shift`,
        status: n.status,
      })
    );

    staff.forEach((s) =>
      list.push({
        id: `stf-${s.id}`,
        name: s.name,
        type: "Staff",
        phone: s.phone,
        subtitle: `${s.role} · ${s.department}`,
        status: s.status,
      })
    );

    return list;
  }, [patients, doctors, nurses, staff]);

  const filteredContacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return unifiedContacts.filter((c) => {
      const catMatch = category === "All" || c.type === category;
      const queryMatch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [unifiedContacts, category, search]);

  const handleSaveIp = (e: React.FormEvent) => {
    e.preventDefault();
    updateVoipConfig(ipForm);
  };

  const handleManualDial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dialInput.trim()) return;
    initiateCall({
      calleeName: `Extension / Number`,
      calleeType: "External",
      phoneNumber: dialInput.trim(),
      calleeSubtitle: "Manual Dial Pad",
    });
    setDialInput("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="VoIP & IP-PBX Calling Center"
        subtitle="Direct IP-based calling to Patients, Doctors, Nurses, and Hospital Staff with centralized PBX server configuration & call logs"
        badge={
          <Badge variant={voipConfig.enabled && voipConfig.serverIp ? "success" : "warning"} dot>
            {voipConfig.enabled && voipConfig.serverIp
              ? `PBX Connected: ${voipConfig.serverIp}`
              : "IP-PBX Ready (Add Server IP)"}
          </Badge>
        }
      />

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Callable Directory" value={unifiedContacts.length} subtext="Patients, Doctors, Nurses, Staff" icon={Phone} accent="teal" />
        <StatCard label="Total Calls Logged" value={callLogs.length} icon={PhoneOutgoing} accent="navy" />
        <StatCard
          label="Completed Calls"
          value={callLogs.filter((c) => c.status === "Completed").length}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          label="Active PBX IP"
          value={voipConfig.serverIp || "Not Set"}
          subtext={`Ext: ${voipConfig.callerExtension}`}
          icon={Server}
          accent="sky"
        />
      </div>

      {/* IP-PBX Server Configuration Card */}
      <Card>
        <CardHeader
          title="IP-PBX / VoIP Server Configuration"
          subtitle="Enter your local or cloud PBX IP address (Asterisk, FreePBX, 3CX, or custom SIP/HTTP gateway) to route live calls"
          action={
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#142D4E]">
              <input
                type="checkbox"
                checked={ipForm.enabled}
                onChange={(e) => setIpForm({ ...ipForm, enabled: e.target.checked })}
                className="h-4 w-4 rounded accent-[#0F9D8A]"
              />
              Enable Live IP Dispatch
            </label>
          }
        />
        <CardBody>
          <form onSubmit={handleSaveIp} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">PBX Server IP *</label>
              <input
                type="text"
                value={ipForm.serverIp}
                onChange={(e) => setIpForm({ ...ipForm, serverIp: e.target.value })}
                placeholder="e.g. 192.168.1.50"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Port</label>
              <input
                type="text"
                value={ipForm.port}
                onChange={(e) => setIpForm({ ...ipForm, port: e.target.value })}
                placeholder="8089 / 5060"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Protocol</label>
              <select
                value={ipForm.protocol}
                onChange={(e) => setIpForm({ ...ipForm, protocol: e.target.value as VoipConfig["protocol"] })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-[#0F9D8A] focus:outline-none"
              >
                <option>HTTP Click-to-Call</option>
                <option>SIP over WebSocket (WSS)</option>
                <option>Asterisk ARI</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Caller Extension</label>
              <input
                type="text"
                value={ipForm.callerExtension}
                onChange={(e) => setIpForm({ ...ipForm, callerExtension: e.target.value })}
                placeholder="1001"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs focus:border-[#0F9D8A] focus:outline-none"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0F9D8A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B7D6E]"
              >
                <Save className="h-3.5 w-3.5" />
                Save IP
              </button>
              <button
                type="button"
                onClick={() =>
                  pushToast({
                    title: ipForm.serverIp ? `PBX Pinged (${ipForm.serverIp}:${ipForm.port})` : "Enter Server IP First",
                    description: ipForm.serverIp
                      ? `Protocol: ${ipForm.protocol} · Ext ${ipForm.callerExtension} ready.`
                      : "Type your IP-PBX address above and click Save IP.",
                    type: ipForm.serverIp ? "success" : "warning",
                  })
                }
                className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#142D4E] hover:bg-slate-50"
              >
                <Radio className="h-3.5 w-3.5 text-[#0F9D8A]" />
              </button>
            </div>
          </form>
        </CardBody>
      </Card>

      {/* Main Directory + Manual Dialer */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Unified Contact Directory */}
        <Card className="xl:col-span-2">
          <CardHeader
            title="Unified Hospital Call Directory"
            subtitle="Click Call on any Patient, Doctor, Nurse, or Staff member"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
            <div className="flex flex-wrap gap-1.5">
              {(["All", "Patient", "Doctor", "Nurse", "Staff"] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    category === cat
                      ? "bg-[#142D4E] text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {cat === "All" ? "All" : `${cat}s`}
                </button>
              ))}
            </div>
            <div className="relative min-w-[200px] flex-1 max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, phone, ward..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50/80 py-1.5 pl-8 pr-3 text-xs focus:border-[#0F9D8A] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-h-[440px] overflow-y-auto modal-scroll">
            {filteredContacts.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50/70">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-slate-900">{c.name}</p>
                    <Badge
                      variant={
                        c.type === "Doctor"
                          ? "teal"
                          : c.type === "Nurse"
                          ? "info"
                          : c.type === "Patient"
                          ? "navy"
                          : "neutral"
                      }
                    >
                      {c.type}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {c.subtitle} · <span className="font-mono text-slate-700">{c.phone}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <StatusBadge status={c.status} />
                  <button
                    onClick={() =>
                      initiateCall({
                        calleeName: c.name,
                        calleeType: c.type,
                        phoneNumber: c.phone,
                        calleeSubtitle: c.subtitle,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F9D8A] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#0B7D6E]"
                  >
                    <PhoneCall className="h-3.5 w-3.5" />
                    Call
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Manual Dial Pad */}
        <Card className="h-fit">
          <CardHeader title="Quick IP Dial Pad" subtitle="Dial any internal extension or phone number" />
          <CardBody>
            <form onSubmit={handleManualDial} className="space-y-4">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={dialInput}
                  onChange={(e) => setDialInput(e.target.value)}
                  placeholder="Enter number or ext..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-center font-mono text-sm font-bold text-[#142D4E] focus:border-[#0F9D8A] focus:bg-white focus:outline-none"
                />
                {dialInput && (
                  <button
                    type="button"
                    onClick={() => setDialInput((prev) => prev.slice(0, -1))}
                    className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-100"
                    aria-label="Backspace"
                  >
                    <Delete className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {DIAL_KEYS.map((k) => (
                  <button
                    type="button"
                    key={k}
                    onClick={() => setDialInput((prev) => prev + k)}
                    className="rounded-xl border border-slate-200 bg-white py-2.5 font-mono text-sm font-bold text-[#142D4E] transition-colors hover:border-[#0F9D8A] hover:bg-[#E6F7F4]"
                  >
                    {k}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={!dialInput.trim()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F9D8A] py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#0B7D6E] disabled:opacity-40"
              >
                <PhoneCall className="h-4 w-4" />
                Place IP Call
              </button>
            </form>
          </CardBody>
        </Card>
      </div>

      {/* Call History / CDR Log */}
      <Card>
        <CardHeader title="Recent Call History (CDR Log)" subtitle="Recorded calls with duration, PBX server, and 1-click redial" />
        <div className="smooth-scroll overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Callee</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Number</th>
                <th className="px-4 py-3">Initiated By</th>
                <th className="px-4 py-3">Time &amp; Duration</th>
                <th className="px-4 py-3">PBX Route</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Redial</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {callLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-semibold text-slate-900">{log.calleeName}</td>
                  <td className="px-4 py-3">
                    <Badge variant="navy">{log.calleeType}</Badge>
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-700">{log.phoneNumber}</td>
                  <td className="px-4 py-3 text-slate-600">{log.callerName}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {log.timestamp} · <strong className="text-slate-900">{formatDuration(log.durationSeconds)}</strong>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-500">{log.pbxServer}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={log.status} />
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() =>
                        initiateCall({
                          calleeName: log.calleeName,
                          calleeType: log.calleeType,
                          phoneNumber: log.phoneNumber,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-[#0B7D6E] hover:border-[#0F9D8A] hover:bg-[#E6F7F4]"
                    >
                      <Phone className="h-3 w-3" />
                      Redial
                    </button>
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
