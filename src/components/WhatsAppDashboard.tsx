"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  MessageCircle,
  Plus,
  QrCode,
  Send,
  ShieldCheck,
  Trash2,
} from "lucide-react";

export interface WaTemplate {
  id: string;
  title: string;
  trigger: string;
  enabled: boolean;
  message: string;
}

interface WaSession {
  connected: boolean;
  method: "QR" | "API_KEY";
  connectedAt?: string;
  phoneLabel?: string;
  sessionToken?: string;
  apiPhoneId?: string;
  apiWabaId?: string;
  apiAccessToken?: string;
  webhookToken?: string;
}

export function WhatsAppDashboard({
  appKey,
  appName,
  defaultShopName,
  defaultTemplates,
}: {
  appKey: string;
  appName: string;
  defaultShopName: string;
  defaultTemplates: WaTemplate[];
}) {
  const storageKey = `eazi_wa_${appKey}`;
  const tplStorageKey = `eazi_wa_tpl_${appKey}`;
  const settingsKey = `eazi_shop_settings_${appKey}`;

  const [shopName, setShopName] = useState(defaultShopName);
  const [mode, setMode] = useState<"QR" | "API_KEY">("QR");
  const [session, setSession] = useState<WaSession>({ connected: false, method: "QR" });
  const [qrUrl, setQrUrl] = useState("");
  const [sessionId] = useState(() => `EAZI-${appKey.toUpperCase()}-PERSIST`);

  // Official API Key fields
  const [apiPhoneId, setApiPhoneId] = useState("");
  const [apiWabaId, setApiWabaId] = useState("");
  const [apiAccessToken, setApiAccessToken] = useState("");
  const [webhookToken, setWebhookToken] = useState("eazi_verify_2026");
  const [showToken, setShowToken] = useState(false);

  // Business-customized templates
  const [templates, setTemplates] = useState<WaTemplate[]>(defaultTemplates);
  const [newTitle, setNewTitle] = useState("");
  const [newTrigger, setNewTrigger] = useState("Custom Reminder");
  const [newMsg, setNewMsg] = useState("");
  const [logs, setLogs] = useState<{ id: string; text: string; time: string; channel: string }[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem(settingsKey);
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        if (parsed.shopName) setShopName(parsed.shopName);
      }
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed: WaSession = JSON.parse(saved);
        setSession(parsed);
        setMode(parsed.method || "QR");
        if (parsed.apiPhoneId) setApiPhoneId(parsed.apiPhoneId);
        if (parsed.apiWabaId) setApiWabaId(parsed.apiWabaId);
        if (parsed.apiAccessToken) setApiAccessToken(parsed.apiAccessToken);
        if (parsed.webhookToken) setWebhookToken(parsed.webhookToken);
      }
      const savedTpls = localStorage.getItem(tplStorageKey);
      if (savedTpls) setTemplates(JSON.parse(savedTpls));
    } catch {}
  }, [storageKey, tplStorageKey, settingsKey]);

  useEffect(() => {
    QRCode.toDataURL(`https://wa.me/?text=PAIR_${sessionId}`, {
      width: 240,
      margin: 2,
      color: { dark: "#0B5374", light: "#FFFFFF" },
    }).then(setQrUrl);
  }, [sessionId]);

  const persistSession = (next: WaSession) => {
    setSession(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
    window.dispatchEvent(new Event("eazi-shop-settings-updated"));
  };

  const persistTemplates = (next: WaTemplate[]) => {
    setTemplates(next);
    localStorage.setItem(tplStorageKey, JSON.stringify(next));
  };

  const connectViaQr = () => {
    persistSession({
      connected: true,
      method: "QR",
      connectedAt: new Date().toLocaleString(),
      phoneLabel: "+91 98470 ••••• (Persistent Web Session)",
      sessionToken: sessionId,
    });
    notify("WhatsApp QR connected! Session stays logged in until you disconnect.");
  };

  const connectViaApi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiPhoneId.trim() || !apiAccessToken.trim()) {
      return notify("Enter both Phone Number ID and Permanent Access Token");
    }
    persistSession({
      connected: true,
      method: "API_KEY",
      connectedAt: new Date().toLocaleString(),
      phoneLabel: `Cloud API • ID ${apiPhoneId.slice(-4)}`,
      apiPhoneId,
      apiWabaId,
      apiAccessToken,
      webhookToken,
    });
    notify("Official WhatsApp Cloud API connected securely!");
  };

  const disconnect = () => {
    persistSession({ connected: false, method: mode });
    notify("WhatsApp disconnected. Scan QR or enter API key to reconnect.");
  };

  const testSend = (tpl: WaTemplate) => {
    const rendered = tpl.message
      .replaceAll("{shopName}", shopName)
      .replaceAll("{customerName}", "Aarav")
      .replaceAll("{orderCode}", "EZ-1042")
      .replaceAll("{stamps}", "2")
      .replaceAll("{totalStamps}", "6")
      .replaceAll("{amount}", "340")
      .replaceAll("{balance}", "1,500")
      .replaceAll("{dueDate}", "Tomorrow 6 PM")
      .replaceAll("{garmentType}", "Bridal Blouse")
      .replaceAll("{slotTime}", "11:30 AM")
      .replaceAll("{staffName}", "Maya")
      .replaceAll("{deviceModel}", "iPhone 15 Pro")
      .replaceAll("{warrantyDays}", "90")
      .replaceAll("{garmentCount}", "6")
      .replaceAll("{rackBin}", "RACK-A2")
      .replaceAll("{pickupSlot}", "6-8 PM")
      .replaceAll("{issueCount}", "3");

    setLogs((p) => [
      {
        id: String(Date.now()),
        text: rendered,
        time: new Date().toLocaleTimeString(),
        channel: session.connected ? session.method : "PREVIEW",
      },
      ...p,
    ]);
    notify(`Queued test "${tpl.title}" via ${session.connected ? session.method : "Preview Mode"}`);
  };

  const addTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newMsg.trim()) return;
    persistTemplates([
      ...templates,
      { id: `custom-${Date.now()}`, title: newTitle.trim(), trigger: newTrigger.trim(), enabled: true, message: newMsg.trim() },
    ]);
    setNewTitle("");
    setNewMsg("");
    notify("Custom automation template added!");
  };

  return (
    <div className="min-h-screen bg-[#E3EBF0] pb-16 text-[#0B5374]">
      <header className="sticky top-0 z-30 bg-[#0B5374] text-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-base font-extrabold">{appName} — WhatsApp Automation Dashboard</h1>
              <p className="text-[11px] text-[#99DBE5]">{shopName} • Auto-Replies, Reminders &amp; Persistent QR Session</p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold ${
              session.connected ? "bg-[#EAB308] text-[#0B5374]" : "bg-white/15 text-[#99DBE5]"
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${session.connected ? "bg-[#0B5374]" : "bg-red-400"}`} />
            {session.connected ? `Connected (${session.method})` : "Disconnected"}
          </span>
        </div>
      </header>

      {toast && (
        <div className="fixed left-1/2 top-16 z-50 -translate-x-1/2 rounded-full bg-[#0B5374] px-5 py-2.5 text-xs font-bold text-white shadow-xl ring-2 ring-[#EAB308]">
          {toast}
        </div>
      )}

      <main className="mx-auto grid max-w-6xl gap-6 px-4 pt-6 lg:grid-cols-12">
        {/* LEFT: Connection Panel (QR Primary + Risk Warning + API Key Recommended) */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-black">
                <MessageCircle className="h-5 w-5 text-[#5CB2C7]" /> Connect WhatsApp
              </h2>
            </div>

            {/* Mode Switcher — QR is PRIMARY */}
            <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-[#E3EBF0] p-1.5">
              <button
                onClick={() => setMode("QR")}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition ${
                  mode === "QR" ? "bg-[#0B5374] text-white shadow" : "text-[#0B5374]"
                }`}
              >
                <QrCode className="h-4 w-4" /> QR Scan (Primary)
              </button>
              <button
                onClick={() => setMode("API_KEY")}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition ${
                  mode === "API_KEY" ? "bg-[#0B5374] text-white shadow" : "text-[#0B5374]"
                }`}
              >
                <KeyRound className="h-4 w-4" /> API Key (Best)
              </button>
            </div>

            {/* Persistent Connected Banner */}
            {session.connected && (
              <div className="mt-4 rounded-2xl border-2 border-[#5CB2C7] bg-[#99DBE5]/25 p-4">
                <div className="flex items-center gap-2 font-extrabold text-[#0B5374]">
                  <CheckCircle2 className="h-5 w-5 text-[#0B5374]" />
                  <span>WhatsApp Staying Logged In</span>
                </div>
                <p className="mt-1 text-xs font-semibold text-[#0B5374]/80">{session.phoneLabel}</p>
                <p className="mt-0.5 text-[11px] text-[#0B5374]/60">Connected: {session.connectedAt} • Persists until you disconnect.</p>
                <button
                  onClick={disconnect}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white"
                >
                  <LogOut className="h-3.5 w-3.5" /> Disconnect WhatsApp
                </button>
              </div>
            )}

            {/* QR MODE */}
            {mode === "QR" && (
              <div className="mt-4 space-y-4">
                {/* Explicit Risk Warning + Official API Recommendation */}
                <div className="rounded-2xl border-2 border-[#EAB308] bg-[#EAB308]/15 p-4 text-xs text-[#0B5374]">
                  <div className="flex items-center gap-2 font-black">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-[#0B5374]" />
                    <span>Ban Risk Warning</span>
                  </div>
                  <p className="mt-1 leading-relaxed font-medium">
                    Using <strong>QR Scan (WhatsApp Web session)</strong> carries a chance that WhatsApp may restrict or <strong>ban your number</strong> for automated replies/reminders.{" "}
                    <strong>We strongly recommend the Official WhatsApp Business API Key</strong> for production businesses.
                  </p>
                  <button
                    onClick={() => setMode("API_KEY")}
                    className="mt-2 font-extrabold underline"
                  >
                    Switch to Recommended API Key →
                  </button>
                </div>

                {!session.connected && (
                  <div className="rounded-2xl border border-[#99DBE5] bg-[#E3EBF0]/40 p-5 text-center">
                    {qrUrl && (
                      <img src={qrUrl} alt="WhatsApp Pairing QR" className="mx-auto h-48 w-48 rounded-2xl bg-white p-2 shadow" />
                    )}
                    <p className="mt-3 text-xs font-bold">Open WhatsApp → Linked Devices → Link a Device</p>
                    <p className="mt-1 text-[11px] text-[#0B5374]/65">Once paired, your session stays logged in permanently until you disconnect.</p>
                    <button
                      onClick={connectViaQr}
                      className="mt-4 w-full rounded-xl bg-[#0B5374] py-3 text-sm font-extrabold text-white shadow hover:bg-[#0B5374]/90"
                    >
                      Confirm QR Scanned &amp; Keep Logged In
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* API KEY MODE (RECOMMENDED) */}
            {mode === "API_KEY" && (
              <form onSubmit={connectViaApi} className="mt-4 space-y-3">
                <div className="flex items-start gap-2 rounded-2xl bg-[#99DBE5]/35 p-3.5 text-xs font-semibold text-[#0B5374]">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0B5374]" />
                  <span><strong>Recommended:</strong> Official Meta WhatsApp Cloud API keeps your number safe from bans and unlocks verified templates.</span>
                </div>

                <input
                  required
                  placeholder="Phone Number ID (from Meta Developer Console)"
                  value={apiPhoneId}
                  onChange={(e) => setApiPhoneId(e.target.value)}
                  className="w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B5374]"
                />
                <input
                  placeholder="WhatsApp Business Account ID (WABA ID)"
                  value={apiWabaId}
                  onChange={(e) => setApiWabaId(e.target.value)}
                  className="w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B5374]"
                />
                <div className="relative">
                  <input
                    required
                    type={showToken ? "text" : "password"}
                    placeholder="Permanent Access Token (EAAG...)"
                    value={apiAccessToken}
                    onChange={(e) => setApiAccessToken(e.target.value)}
                    className="w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3.5 py-2.5 pr-10 text-sm outline-none focus:border-[#0B5374]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowToken((v) => !v)}
                    className="absolute right-3 top-2.5 text-[#5CB2C7]"
                  >
                    {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <input
                  placeholder="Webhook Verify Token"
                  value={webhookToken}
                  onChange={(e) => setWebhookToken(e.target.value)}
                  className="w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3.5 py-2.5 font-mono text-xs outline-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#EAB308] py-3 text-sm font-black text-[#0B5374] shadow"
                >
                  Save &amp; Connect Official API
                </button>
              </form>
            )}
          </div>

          {/* Delivery Log */}
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <h3 className="text-sm font-black">Recent Outgoing Log</h3>
            {logs.length === 0 ? (
              <p className="mt-2 text-xs text-[#0B5374]/60">Click &quot;Test Send&quot; on any template to preview outgoing WhatsApp alerts.</p>
            ) : (
              <div className="mt-3 max-h-56 space-y-2 overflow-y-auto">
                {logs.map((l) => (
                  <div key={l.id} className="rounded-xl bg-[#E3EBF0]/55 p-3 text-xs">
                    <div className="flex justify-between font-mono text-[10px] font-bold text-[#5CB2C7]">
                      <span>{l.channel}</span>
                      <span>{l.time}</span>
                    </div>
                    <p className="mt-1">{l.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Business-Customized Auto-Replies & Reminders */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-black">Customized Auto-Replies &amp; Reminders ({appName})</h2>
            <p className="mt-1 text-xs text-[#0B5374]/65">
              Edit any message template for <strong>{shopName}</strong>. Changes save automatically.
            </p>

            <div className="mt-4 space-y-3">
              {templates.map((tpl) => (
                <div key={tpl.id} className="rounded-2xl border border-[#99DBE5]/70 bg-[#E3EBF0]/30 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold">{tpl.title}</h3>
                      <span className="rounded-full bg-[#99DBE5]/50 px-2.5 py-0.5 text-[10px] font-bold">{tpl.trigger}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => testSend(tpl)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#0B5374] px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <Send className="h-3 w-3" /> Test Send
                      </button>
                      <button
                        onClick={() =>
                          persistTemplates(
                            templates.map((x) => (x.id === tpl.id ? { ...x, enabled: !x.enabled } : x))
                          )
                        }
                        className={`rounded-full px-3 py-1.5 text-[11px] font-extrabold ${
                          tpl.enabled ? "bg-[#EAB308] text-[#0B5374]" : "bg-[#E3EBF0] text-[#0B5374]/60"
                        }`}
                      >
                        {tpl.enabled ? "ON" : "OFF"}
                      </button>
                      <button
                        onClick={() => persistTemplates(templates.filter((x) => x.id !== tpl.id))}
                        className="rounded-xl p-1.5 text-red-500 hover:bg-red-50"
                        aria-label="Delete rule"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    value={tpl.message}
                    onChange={(e) =>
                      persistTemplates(
                        templates.map((x) => (x.id === tpl.id ? { ...x, message: e.target.value } : x))
                      )
                    }
                    className="mt-3 w-full rounded-xl border border-[#99DBE5] bg-white p-2.5 text-xs outline-none focus:border-[#0B5374]"
                  />
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={addTemplate} className="rounded-3xl bg-white p-6 shadow-sm">
            <h3 className="flex items-center gap-2 text-sm font-black">
              <Plus className="h-4 w-4 text-[#EAB308]" /> Add Custom Auto-Reply / Reminder Rule
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input required placeholder="Rule Title (e.g. Festival Offer)" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2 text-xs" />
              <input placeholder="Trigger (e.g. Keyword: PRICE)" value={newTrigger} onChange={(e) => setNewTrigger(e.target.value)} className="rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2 text-xs" />
            </div>
            <textarea required rows={2} placeholder="Message text... use {customerName}, {shopName}, {orderCode}" value={newMsg} onChange={(e) => setNewMsg(e.target.value)} className="mt-3 w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 p-3 text-xs" />
            <button type="submit" className="mt-3 rounded-xl bg-[#EAB308] px-5 py-2.5 text-xs font-black text-[#0B5374]">
              Save New Rule
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
