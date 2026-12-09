"use client";

import React, { useEffect, useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";

const QUICK_TEMPLATES = [
  {
    name: "Appointment Reminder",
    text: "Dear {name}, reminder for your upcoming appointment at MedCore Hospital. Please arrive 15 mins early.",
  },
  {
    name: "Lab Report Ready",
    text: "Dear {name}, your diagnostic lab report is approved and ready for collection at MedCore Diagnostic Center.",
  },
  {
    name: "Duty Shift Alert",
    text: "Hi {name}, please check your updated duty roster shift assignment on MedCore ERP.",
  },
  {
    name: "Payment Reminder",
    text: "Dear {name}, a friendly reminder regarding your pending balance at MedCore Hospital Billing Desk.",
  },
];

export function QuickSmsModal() {
  const { smsModalTarget, closeSmsModal, sendSms, smsConfig } = useErp();
  const [message, setMessage] = useState("");
  const [templateName, setTemplateName] = useState<string>("Custom");

  useEffect(() => {
    if (smsModalTarget) {
      setMessage("");
      setTemplateName("Custom");
    }
  }, [smsModalTarget]);

  if (!smsModalTarget) return null;

  const segments = Math.max(1, Math.ceil(message.length / 160));

  const applyTemplate = (name: string, text: string) => {
    setTemplateName(name);
    setMessage(text.replace(/\{name\}/gi, smsModalTarget.recipientName));
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    sendSms({
      recipientName: smsModalTarget.recipientName,
      recipientType: smsModalTarget.recipientType,
      phoneNumber: smsModalTarget.phoneNumber,
      message: message.trim(),
      templateName,
    });
    closeSmsModal();
  };

  return (
    <Modal
      open={Boolean(smsModalTarget)}
      onClose={closeSmsModal}
      title={`Send SMS to ${smsModalTarget.recipientName}`}
      subtitle={`${smsModalTarget.recipientType} · ${smsModalTarget.phoneNumber}${
        smsModalTarget.subtitle ? ` · ${smsModalTarget.subtitle}` : ""
      }`}
      size="md"
    >
      <form onSubmit={handleSend} className="space-y-4">
        <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
            <MessageSquare className="h-3.5 w-3.5 text-[#0F9D8A]" />
            Sender ID: <strong className="text-[#142D4E]">{smsConfig.senderId}</strong>
          </span>
          <Badge variant={smsConfig.enabled && smsConfig.apiUrl ? "success" : "teal"}>
            {smsConfig.enabled && smsConfig.apiUrl ? smsConfig.provider : "Gateway Ready"}
          </Badge>
        </div>

        {/* 1-Click Templates */}
        <div>
          <p className="mb-1.5 text-xs font-semibold text-slate-700">Quick Templates</p>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_TEMPLATES.map((tpl) => (
              <button
                type="button"
                key={tpl.name}
                onClick={() => applyTemplate(tpl.name, tpl.text)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  templateName === tpl.name
                    ? "bg-[#142D4E] text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {tpl.name}
              </button>
            ))}
          </div>
        </div>

        {/* Message Box */}
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">SMS Message *</label>
            <span className="font-mono text-[11px] text-slate-500">
              {message.length} chars · {segments} SMS
            </span>
          </div>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your SMS message here..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:border-[#0F9D8A] focus:outline-none focus:ring-2 focus:ring-[#0F9D8A]/15"
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={closeSmsModal}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!message.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F9D8A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0B7D6E] disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
            Send SMS
          </button>
        </div>
      </form>
    </Modal>
  );
}
