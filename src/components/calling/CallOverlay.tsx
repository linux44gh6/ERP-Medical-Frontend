"use client";

import React, { useEffect, useState } from "react";
import {
  Grid3X3,
  Mic,
  MicOff,
  Pause,
  PhoneOff,
  Play,
  Radio,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { Badge } from "@/components/ui/Badge";

const DTMF_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function CallOverlay() {
  const {
    activeCall,
    voipConfig,
    toggleCallMute,
    toggleCallHold,
    toggleCallSpeaker,
    endActiveCall,
  } = useErp();

  const [elapsed, setElapsed] = useState(0);
  const [showKeypad, setShowKeypad] = useState(false);
  const [dtmfDigits, setDtmfDigits] = useState("");

  useEffect(() => {
    if (!activeCall || !activeCall.connectedAt) {
      setElapsed(0);
      return;
    }
    const interval = setInterval(() => {
      if (activeCall.status === "Connected" && activeCall.connectedAt) {
        setElapsed(Math.floor((Date.now() - activeCall.connectedAt) / 1000));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [activeCall]);

  useEffect(() => {
    if (!activeCall) {
      setShowKeypad(false);
      setDtmfDigits("");
    }
  }, [activeCall]);

  if (!activeCall) return null;

  return (
    <div className="no-print fixed bottom-5 left-5 z-[65] w-80 overflow-hidden rounded-2xl border border-slate-200 bg-[#142D4E] text-white shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 bg-[#0E2038] px-4 py-2.5">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-teal-300">
          <Radio
            className={`h-3.5 w-3.5 ${
              activeCall.status === "Connected" ? "text-emerald-400" : "animate-pulse text-amber-300"
            }`}
          />
          <span>
            {voipConfig.enabled && voipConfig.serverIp
              ? `PBX ${voipConfig.serverIp}`
              : "MedCore VoIP Softphone"}
          </span>
        </div>
        <Badge variant="teal">{activeCall.calleeType}</Badge>
      </div>

      {/* Callee Info */}
      <div className="px-5 py-4 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0F9D8A] text-lg font-bold text-white shadow-md">
          {activeCall.calleeName
            .replace("Dr. ", "")
            .split(" ")
            .map((w) => w[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()}
        </div>
        <h3 className="mt-2.5 text-sm font-bold text-white">{activeCall.calleeName}</h3>
        <p className="font-mono text-xs text-slate-300">{activeCall.phoneNumber}</p>
        {activeCall.calleeSubtitle && (
          <p className="mt-0.5 text-[11px] text-slate-400">{activeCall.calleeSubtitle}</p>
        )}

        <div className="mt-2.5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
          <span
            className={`h-2 w-2 rounded-full ${
              activeCall.status === "Connected"
                ? "bg-emerald-400"
                : activeCall.status === "On Hold"
                ? "bg-amber-400"
                : "animate-ping bg-teal-300"
            }`}
          />
          <span>
            {activeCall.status === "Connected"
              ? formatTimer(elapsed)
              : activeCall.status === "On Hold"
              ? `On Hold · ${formatTimer(elapsed)}`
              : `${activeCall.status}...`}
          </span>
        </div>
      </div>

      {/* Optional DTMF Keypad */}
      {showKeypad && (
        <div className="border-t border-white/10 bg-[#0E2038]/80 px-4 py-3">
          {dtmfDigits && (
            <p className="mb-2 text-center font-mono text-xs tracking-widest text-teal-300">
              {dtmfDigits}
            </p>
          )}
          <div className="grid grid-cols-3 gap-1.5">
            {DTMF_KEYS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setDtmfDigits((prev) => prev + k)}
                className="rounded-lg bg-white/10 py-1.5 font-mono text-xs font-bold text-white hover:bg-white/20"
              >
                {k}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Call Controls */}
      <div className="grid grid-cols-5 gap-2 border-t border-white/10 bg-[#0E2038] px-4 py-3.5">
        <button
          type="button"
          onClick={toggleCallMute}
          title={activeCall.muted ? "Unmute" : "Mute"}
          className={`flex flex-col items-center justify-center rounded-xl py-2 text-[10px] font-medium transition-colors ${
            activeCall.muted ? "bg-amber-500/20 text-amber-300" : "bg-white/10 text-slate-200 hover:bg-white/20"
          }`}
        >
          {activeCall.muted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          <span className="mt-1">{activeCall.muted ? "Muted" : "Mute"}</span>
        </button>

        <button
          type="button"
          onClick={toggleCallHold}
          disabled={activeCall.status !== "Connected" && activeCall.status !== "On Hold"}
          title="Hold / Resume"
          className={`flex flex-col items-center justify-center rounded-xl py-2 text-[10px] font-medium transition-colors disabled:opacity-40 ${
            activeCall.status === "On Hold"
              ? "bg-amber-500/20 text-amber-300"
              : "bg-white/10 text-slate-200 hover:bg-white/20"
          }`}
        >
          {activeCall.status === "On Hold" ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          <span className="mt-1">{activeCall.status === "On Hold" ? "Resume" : "Hold"}</span>
        </button>

        <button
          type="button"
          onClick={toggleCallSpeaker}
          title="Speaker"
          className={`flex flex-col items-center justify-center rounded-xl py-2 text-[10px] font-medium transition-colors ${
            activeCall.speaker ? "bg-teal-500/25 text-teal-300" : "bg-white/10 text-slate-200 hover:bg-white/20"
          }`}
        >
          {activeCall.speaker ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          <span className="mt-1">Speaker</span>
        </button>

        <button
          type="button"
          onClick={() => setShowKeypad((v) => !v)}
          title="Keypad"
          className={`flex flex-col items-center justify-center rounded-xl py-2 text-[10px] font-medium transition-colors ${
            showKeypad ? "bg-teal-500/25 text-teal-300" : "bg-white/10 text-slate-200 hover:bg-white/20"
          }`}
        >
          <Grid3X3 className="h-4 w-4" />
          <span className="mt-1">Keypad</span>
        </button>

        <button
          type="button"
          onClick={endActiveCall}
          title="End Call"
          className="flex flex-col items-center justify-center rounded-xl bg-rose-600 py-2 text-[10px] font-semibold text-white transition-colors hover:bg-rose-700"
        >
          <PhoneOff className="h-4 w-4" />
          <span className="mt-1">End</span>
        </button>
      </div>
    </div>
  );
}
