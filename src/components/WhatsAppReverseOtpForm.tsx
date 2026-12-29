"use client";

import React, { useRef, useState } from "react";
import { CheckCircle2, ExternalLink, Loader2, ShieldCheck } from "lucide-react";

export function WhatsAppReverseOtpForm({ appName }: { appName: string }) {
  const [dial, setDial] = useState("+91");
  const [phone, setPhone] = useState("");
  const [phase, setPhase] = useState<"idle" | "starting" | "waiting" | "verified" | "error">("idle");
  const [waUrl, setWaUrl] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const start = async (e: React.FormEvent) => {
    e.preventDefault();
    if (timerRef.current) clearTimeout(timerRef.current);
    setMsg(null);
    setWaUrl(null);
    setPhase("starting");
    try {
      const fullPhone = dial + phone.replace(/\D/g, "");
      const res = await fetch("/api/auth/reverse-otp/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: fullPhone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Could not start WhatsApp verification.");
        setPhase("error");
        return;
      }
      setWaUrl(data.url);
      setPhase("waiting");
      const deadline = Date.now() + (data.expires_in || 600) * 1000;
      const poll = async () => {
        try {
          const s = await fetch(`/api/auth/reverse-otp/status/${data.id}`, {
            headers: { Authorization: `Bearer ${data.poll_token}` },
            cache: "no-store",
          });
          if (s.ok) {
            const st = await s.json();
            if (st.status === "verified") {
              setPhase("verified");
              setWaUrl(null);
              return;
            }
            if (st.status === "expired") {
              setMsg("Challenge expired. Generate another verification link.");
              setPhase("error");
              setWaUrl(null);
              return;
            }
          }
        } catch {}
        if (Date.now() > deadline) {
          setMsg("Verification timed out. Try again.");
          setPhase("error");
          return;
        }
        timerRef.current = setTimeout(poll, 3000);
      };
      poll();
    } catch {
      setMsg("Network error. Please try again.");
      setPhase("error");
    }
  };

  return (
    <div className="space-y-3">
      <form onSubmit={start} className="space-y-2.5">
        <div className="flex gap-2">
          <select value={dial} onChange={(e) => setDial(e.target.value)} className="rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-2.5 py-2 text-xs font-bold text-[#0B5374]">
            <option value="+91">+91</option>
            <option value="+971">+971</option>
            <option value="+966">+966</option>
            <option value="+1">+1</option>
            <option value="+44">+44</option>
            <option value="+65">+65</option>
          </select>
          <input
            type="tel"
            required
            placeholder="WhatsApp number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="flex-1 rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2 font-mono text-xs text-[#0B5374] outline-none focus:border-[#0B5374]"
          />
        </div>
        <button
          type="submit"
          disabled={phase === "starting" || !phone.trim()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B5374] py-2.5 text-xs font-bold text-white transition hover:bg-[#0B5374]/90 disabled:opacity-50"
        >
          {phase === "starting" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Verify WhatsApp Number ({appName})
        </button>
      </form>

      {waUrl && phase === "waiting" && (
        <div className="rounded-xl border border-[#5CB2C7] bg-[#99DBE5]/20 p-3 text-center">
          <a href={waUrl} target="_blank" rel="noopener noreferrer" className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#EAB308] py-2 text-xs font-bold text-[#0B5374]">
            Open WhatsApp &amp; Press Send <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <p className="mt-1.5 flex items-center justify-center gap-1.5 text-[11px] text-[#0B5374]/70">
            <Loader2 className="h-3 w-3 animate-spin" /> Waiting for inbound verification...
          </p>
        </div>
      )}

      {phase === "verified" && (
        <div className="flex items-center gap-2 rounded-xl bg-[#99DBE5]/40 px-3 py-2.5 text-xs font-bold text-[#0B5374]">
          <CheckCircle2 className="h-4 w-4" /> WhatsApp number verified!
        </div>
      )}

      {msg && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-900 ring-1 ring-amber-200">
          {msg}
        </p>
      )}

      <p className="flex items-start gap-1.5 text-[10px] leading-relaxed text-[#0B5374]/60">
        <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-[#5CB2C7]" />
        <span>Same-origin inbound-only WhatsApp verification (never redirects to dead localhost ports).</span>
      </p>
    </div>
  );
}
