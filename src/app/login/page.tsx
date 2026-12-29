"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, ShieldCheck } from "lucide-react";

const EAZIHUB_URL = process.env.NEXT_PUBLIC_EAZIHUB_URL || "http://localhost:3014";

export default function WhatsAppLoginPage() {
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("+91");

  const targetUrl = `${EAZIHUB_URL}/?app=eazitailor${phone.trim() ? `&phone=${encodeURIComponent(country + phone.replace(/\D/g, ""))}` : ""}`;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#E3EBF0] px-4 py-10 text-[#0B5374]">
      <div className="w-full max-w-md rounded-3xl border border-[#99DBE5]/70 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B5374] text-xs font-black text-[#EAB308]">EB</div>
            <span className="text-sm font-extrabold">EaziTailor</span>
          </div>
          <Link href="/" className="inline-flex items-center gap-1 text-xs font-semibold text-[#5CB2C7] hover:text-[#0B5374]">
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </Link>
        </div>

        <h1 className="mt-6 text-2xl font-bold tracking-tight">Sign in with WhatsApp</h1>
        <p className="mt-1.5 text-sm text-[#0B5374]/65">
          One unified EaziBusiness login for owners, managers, and staff. Verify your number via inbound-only WhatsApp Reverse OTP — no SMS sent.
        </p>

        <div className="mt-6 space-y-3">
          <div className="flex gap-2">
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/35 px-3 py-2.5 text-sm font-semibold outline-none"
            >
              <option value="+91">+91</option>
              <option value="+971">+971</option>
              <option value="+966">+966</option>
              <option value="+1">+1</option>
              <option value="+44">+44</option>
              <option value="+65">+65</option>
            </select>
            <input
              type="tel"
              placeholder="WhatsApp number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="flex-1 rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/35 px-3.5 py-2.5 font-mono text-sm outline-none focus:border-[#0B5374]"
            />
          </div>

          <a
            href={targetUrl}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B5374] py-3 text-sm font-semibold text-white transition hover:bg-[#0B5374]/90"
          >
            Continue with WhatsApp <ExternalLink className="h-4 w-4 text-[#EAB308]" />
          </a>

          <p className="pt-1 text-center text-[11px] text-[#0B5374]/55">
            Own a business?{" "}
            <a href={`${EAZIHUB_URL}/onboarding`} className="font-semibold underline underline-offset-2 hover:text-[#0B5374]">
              Create an owner account
            </a>
          </p>
        </div>

        <div className="mt-6 flex items-start gap-2 border-t border-[#E3EBF0] pt-4 text-[11px] leading-relaxed text-[#0B5374]/60">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5CB2C7]" />
          <span>
            Verified strictly via official Meta WhatsApp Cloud API in EaziHub. Missing/hidden sender numbers (BSUID only) stay pending and require an alternative method.
          </span>
        </div>
      </div>
    </div>
  );
}
