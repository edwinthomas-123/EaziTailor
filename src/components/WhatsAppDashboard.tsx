"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogOut,
  MessageCircle,
  Plus,
  QrCode,
  RefreshCw,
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

interface LiveWaState {
  sessionId: string;
  status: "DISCONNECTED" | "INITIALIZING" | "QR_READY" | "CONNECTED";
  connected: boolean;
  qrDataUrl: string | null;
  phone: string | null;
  connectedAt: string | null;
  lastError: string | null;
}

const GATEWAY_URL = process.env.NEXT_PUBLIC_OPENWA_URL || "http://localhost:2785";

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
  const tplStorageKey = `eazi_wa_tpl_${appKey}`;
  const settingsKey = `eazi_shop_settings_${appKey}`;
  const apiStorageKey = `eazi_wa_api_${appKey}`;

  const [shopName, setShopName] = useState(defaultShopName);
  const [mode, setMode] = useState<"QR" | "API_KEY">("QR");
  const [gatewayOnline, setGatewayOnline] = useState<boolean | null>(null);
  const [live, setLive] = useState<LiveWaState>({
    sessionId: appKey,
    status: "DISCONNECTED",
    connected: false,
    qrDataUrl: null,
    phone: null,
    connectedAt: null,
    lastError: null,
  });

  // Official API Key fields
  const [apiPhoneId, setApiPhoneId] = useState("");
  const [apiWabaId, setApiWabaId] = useState("");
  const [apiAccessToken, setApiAccessToken] = useState("");
  const [webhookToken, setWebhookToken] = useState("eazi_verify_2026");
  const [apiConnected, setApiConnected] = useState(false);
  const [showToken, setShowToken] = useState(false);

  // Templates & test send
  const [templates, setTemplates] = useState<WaTemplate[]>(defaultTemplates);
  const [testPhone, setTestPhone] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newTrigger, setNewTrigger] = useState("Custom Reminder");
  const [newMsg, setNewMsg] = useState("");
  const [logs, setLogs] = useState<{ id: string; text: string; time: string; channel: string; to?: string }[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3500);
  };

  const pollStatus = useCallback(async () => {
    try {
      const res = await fetch(`${GATEWAY_URL}/api/sessions/${appKey}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Gateway error");
      const data: LiveWaState = await res.json();
      setGatewayOnline(true);
      setLive(data);
      // Mirror persistent flag for GlobalShopDock badge
      localStorage.setItem(`eazi_wa_${appKey}`, JSON.stringify({ connected: data.connected || apiConnected, method: data.connected ? "QR" : "API_KEY" }));
      window.dispatchEvent(new Event("eazi-shop-settings-updated"));
    } catch {
      setGatewayOnline(false);
    }
  }, [appKey, apiConnected]);

  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem(settingsKey);
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        if (parsed.shopName) setShopName(parsed.shopName);
      }
      const savedTpls = localStorage.getItem(tplStorageKey);
      if (savedTpls) setTemplates(JSON.parse(savedTpls));
      const savedApi = localStorage.getItem(apiStorageKey);
      if (savedApi) {
        const p = JSON.parse(savedApi);
        setApiPhoneId(p.apiPhoneId || "");
        setApiWabaId(p.apiWabaId || "");
        setApiAccessToken(p.apiAccessToken || "");
        setWebhookToken(p.webhookToken || "eazi_verify_2026");
        setApiConnected(Boolean(p.connected));
      }
    } catch {}
    pollStatus();
    const timer = setInterval(pollStatus, 2500);
    return () => clearInterval(timer);
  }, [pollStatus, settingsKey, tplStorageKey, apiStorageKey]);

  const startQrPairing = async () => {
    try {
      const res = await fetch(`${GATEWAY_URL}/api/sessions/${appKey}/start`, { method: "POST" });
      const data: LiveWaState = await res.json();
      setLive(data);
      setGatewayOnline(true);
      notify("Generating real WhatsApp QR code... wait 2–5 seconds.");
    } catch {
      setGatewayOnline(false);
      notify("OpenWA Gateway (port 2785) is offline.");
    }
  };

  const disconnectQr = async () => {
    try {
      const res = await fetch(`${GATEWAY_URL}/api/sessions/${appKey}/logout`, { method: "POST" });
      const data: LiveWaState = await res.json();
      setLive(data);
      notify("WhatsApp logged out & persistent session cleared.");
    } catch {
      notify("Could not reach gateway to disconnect.");
    }
  };

  const connectViaApi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiPhoneId.trim() || !apiAccessToken.trim()) {
      return notify("Enter both Phone Number ID and Permanent Access Token");
    }
    const payload = { connected: true, apiPhoneId, apiWabaId, apiAccessToken, webhookToken };
    localStorage.setItem(apiStorageKey, JSON.stringify(payload));
    localStorage.setItem(`eazi_wa_${appKey}`, JSON.stringify({ connected: true, method: "API_KEY" }));
    window.dispatchEvent(new Event("eazi-shop-settings-updated"));
    setApiConnected(true);
    notify("Official WhatsApp Cloud API Key saved!");
  };

  const persistTemplates = (next: WaTemplate[]) => {
    setTemplates(next);
    localStorage.setItem(tplStorageKey, JSON.stringify(next));
  };

  const testSend = async (tpl: WaTemplate) => {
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

    if (live.connected && testPhone.replace(/\D/g, "").length >= 10) {
      try {
        const res = await fetch(`${GATEWAY_URL}/api/sessions/${appKey}/send`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ to: testPhone, text: rendered }),
        });
        const data = await res.json();
        if (!res.ok) return notify(data.error || "Send failed");
        setLogs((p) => [{ id: String(Date.now()), text: rendered, to: testPhone, time: new Date().toLocaleTimeString(), channel: "OPENWA LIVE" }, ...p]);
        return notify(`Real WhatsApp message sent to ${testPhone}!`);
      } catch {
        return notify("Failed to send through OpenWA Gateway");
      }
    }

    setLogs((p) => [{ id: String(Date.now()), text: rendered, to: testPhone || "Preview", time: new Date().toLocaleTimeString(), channel: "PREVIEW LOG" }, ...p]);
    notify(live.connected ? "Enter a 10-digit recipient number above to send a REAL WhatsApp message." : "Logged preview (scan QR first to send live WhatsApp messages).");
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
    notify("Custom automation rule saved!");
  };

  const isAnyConnected = live.connected || apiConnected;

  return (
    <div className="min-h-screen bg-[#E3EBF0] pb-16 text-[#0B5374]">
      <header className="sticky top-0 z-30 bg-[#0B5374] text-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-base font-extrabold">{appName} — WhatsApp (OpenWA Gateway)</h1>
              <p className="text-[11px] text-[#99DBE5]">{shopName} • Real Baileys Multi-Device QR &amp; Persistent Login</p>
            </div>
          </div>

          <span className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold ${isAnyConnected ? "bg-[#EAB308] text-[#0B5374]" : "bg-white/15 text-[#99DBE5]"}`}>
            <span className={`h-2 w-2 rounded-full ${isAnyConnected ? "bg-emerald-600" : "bg-red-400"}`} />
            {live.connected ? `Connected (+${live.phone})` : apiConnected ? "API Key Active" : "Disconnected"}
          </span>
        </div>
      </header>

      {toast && (
        <div className="fixed left-1/2 top-16 z-50 -translate-x-1/2 rounded-full bg-[#0B5374] px-5 py-2.5 text-xs font-bold text-white shadow-xl ring-2 ring-[#EAB308]">
          {toast}
        </div>
      )}

      <main className="mx-auto grid max-w-6xl gap-6 px-4 pt-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-black">
                <MessageCircle className="h-5 w-5 text-[#5CB2C7]" /> Connect WhatsApp
              </h2>
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${gatewayOnline ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                {gatewayOnline === null ? "Checking..." : gatewayOnline ? "Gateway Live :2785" : "Gateway Offline"}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-[#E3EBF0] p-1.5">
              <button onClick={() => setMode("QR")} className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold ${mode === "QR" ? "bg-[#0B5374] text-white shadow" : "text-[#0B5374]"}`}>
                <QrCode className="h-4 w-4" /> QR Scan (Primary)
              </button>
              <button onClick={() => setMode("API_KEY")} className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold ${mode === "API_KEY" ? "bg-[#0B5374] text-white shadow" : "text-[#0B5374]"}`}>
                <KeyRound className="h-4 w-4" /> API Key (Best)
              </button>
            </div>

            {mode === "QR" && (
              <div className="mt-4 space-y-4">
                <div className="rounded-2xl border-2 border-[#EAB308] bg-[#EAB308]/15 p-4 text-xs text-[#0B5374]">
                  <div className="flex items-center gap-2 font-black">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>Ban Risk Warning</span>
                  </div>
                  <p className="mt-1 font-medium leading-relaxed">
                    Connecting via <strong>QR Scan (OpenWA / Baileys Web session)</strong> carries a chance that WhatsApp may restrict or <strong>ban your number</strong> for automated replies.{" "}
                    <strong>We strongly recommend the Official WhatsApp Business API Key</strong> for production businesses.
                  </p>
                  <button onClick={() => setMode("API_KEY")} className="mt-2 font-extrabold underline">
                    Switch to Recommended API Key →
                  </button>
                </div>

                {live.connected ? (
                  <div className="rounded-2xl border-2 border-[#5CB2C7] bg-[#99DBE5]/25 p-5 text-center">
                    <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                    <h3 className="mt-2 text-base font-black">WhatsApp Connected!</h3>
                    <p className="font-mono text-sm font-bold text-[#0B5374]">+{live.phone}</p>
                    <p className="mt-1 text-[11px] text-[#0B5374]/65">
                      Stored persistently on disk. Stays logged in across restarts until you disconnect.
                    </p>
                    <button onClick={disconnectQr} className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white">
                      <LogOut className="h-4 w-4" /> Disconnect WhatsApp
                    </button>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#99DBE5] bg-[#E3EBF0]/40 p-5 text-center">
                    {live.status === "QR_READY" && live.qrDataUrl ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={live.qrDataUrl} alt="Live WhatsApp Pairing QR" className="mx-auto h-56 w-56 rounded-2xl bg-white p-2 shadow-lg" />
                        <p className="mt-3 text-xs font-extrabold">Scan with WhatsApp → Linked Devices → Link a Device</p>
                        <p className="mt-1 text-[11px] text-[#0B5374]/65">Waiting for phone scan... auto-connects the moment you scan!</p>
                      </>
                    ) : live.status === "INITIALIZING" ? (
                      <div className="py-10">
                        <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#5CB2C7]" />
                        <p className="mt-3 text-xs font-bold">Connecting to WhatsApp servers &amp; generating live QR...</p>
                      </div>
                    ) : (
                      <div className="py-6">
                        <QrCode className="mx-auto h-14 w-14 text-[#5CB2C7]" />
                        <p className="mt-2 text-xs font-bold">Ready to pair your real WhatsApp number</p>
                        {live.lastError && <p className="mt-1 text-[11px] text-red-600">{live.lastError}</p>}
                      </div>
                    )}

                    <button
                      onClick={startQrPairing}
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B5374] py-3 text-sm font-extrabold text-white"
                    >
                      <RefreshCw className="h-4 w-4" />
                      {live.status === "QR_READY" ? "Refresh Live QR Code" : "Generate Real WhatsApp QR"}
                    </button>
                  </div>
                )}
              </div>
            )}

            {mode === "API_KEY" && (
              <form onSubmit={connectViaApi} className="mt-4 space-y-3">
                <div className="flex items-start gap-2 rounded-2xl bg-[#99DBE5]/35 p-3.5 text-xs font-semibold">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                  <span><strong>Recommended:</strong> Official Meta WhatsApp Cloud API keeps your number safe from bans.</span>
                </div>
                <input required placeholder="Phone Number ID" value={apiPhoneId} onChange={(e) => setApiPhoneId(e.target.value)} className="w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3.5 py-2.5 text-sm" />
                <input placeholder="WABA ID" value={apiWabaId} onChange={(e) => setApiWabaId(e.target.value)} className="w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3.5 py-2.5 text-sm" />
                <div className="relative">
                  <input required type={showToken ? "text" : "password"} placeholder="Permanent Access Token (EAAG...)" value={apiAccessToken} onChange={(e) => setApiAccessToken(e.target.value)} className="w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3.5 py-2.5 pr-10 text-sm" />
                  <button type="button" onClick={() => setShowToken((v) => !v)} className="absolute right-3 top-2.5 text-[#5CB2C7]">
                    {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <input placeholder="Webhook Verify Token" value={webhookToken} onChange={(e) => setWebhookToken(e.target.value)} className="w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3.5 py-2.5 font-mono text-xs" />
                <button type="submit" className="w-full rounded-xl bg-[#EAB308] py-3 text-sm font-black text-[#0B5374]">
                  Save &amp; Connect Official API
                </button>
              </form>
            )}
          </div>

          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <h3 className="text-sm font-black">Outgoing Log</h3>
            {logs.length === 0 ? (
              <p className="mt-2 text-xs text-[#0B5374]/60">No messages sent yet.</p>
            ) : (
              <div className="mt-3 max-h-56 space-y-2 overflow-y-auto">
                {logs.map((l) => (
                  <div key={l.id} className="rounded-xl bg-[#E3EBF0]/55 p-3 text-xs">
                    <div className="flex justify-between font-mono text-[10px] font-bold text-[#5CB2C7]">
                      <span>{l.channel} • {l.to}</span>
                      <span>{l.time}</span>
                    </div>
                    <p className="mt-1">{l.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-black">Auto-Replies &amp; Reminders ({appName})</h2>
                <p className="text-xs text-[#0B5374]/65">Customized for <strong>{shopName}</strong>.</p>
              </div>
              <input
                placeholder="Test phone (e.g. 9198470...)"
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
                className="rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2 font-mono text-xs outline-none"
              />
            </div>

            <div className="mt-4 space-y-3">
              {templates.map((tpl) => (
                <div key={tpl.id} className="rounded-2xl border border-[#99DBE5]/70 bg-[#E3EBF0]/30 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold">{tpl.title}</h3>
                      <span className="rounded-full bg-[#99DBE5]/50 px-2.5 py-0.5 text-[10px] font-bold">{tpl.trigger}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => testSend(tpl)} className="inline-flex items-center gap-1 rounded-xl bg-[#0B5374] px-3 py-1.5 text-xs font-bold text-white">
                        <Send className="h-3 w-3" /> Test Send
                      </button>
                      <button
                        onClick={() => persistTemplates(templates.map((x) => (x.id === tpl.id ? { ...x, enabled: !x.enabled } : x)))}
                        className={`rounded-full px-3 py-1.5 text-[11px] font-extrabold ${tpl.enabled ? "bg-[#EAB308] text-[#0B5374]" : "bg-[#E3EBF0] text-[#0B5374]/60"}`}
                      >
                        {tpl.enabled ? "ON" : "OFF"}
                      </button>
                      <button onClick={() => persistTemplates(templates.filter((x) => x.id !== tpl.id))} className="rounded-xl p-1.5 text-red-500">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    value={tpl.message}
                    onChange={(e) => persistTemplates(templates.map((x) => (x.id === tpl.id ? { ...x, message: e.target.value } : x)))}
                    className="mt-3 w-full rounded-xl border border-[#99DBE5] bg-white p-2.5 text-xs outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={addTemplate} className="rounded-3xl bg-white p-6 shadow-sm">
            <h3 className="flex items-center gap-2 text-sm font-black">
              <Plus className="h-4 w-4 text-[#EAB308]" /> Add Custom Rule
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input required placeholder="Rule Title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2 text-xs" />
              <input placeholder="Trigger" value={newTrigger} onChange={(e) => setNewTrigger(e.target.value)} className="rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2 text-xs" />
            </div>
            <textarea required rows={2} placeholder="Message text..." value={newMsg} onChange={(e) => setNewMsg(e.target.value)} className="mt-3 w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 p-3 text-xs" />
            <button type="submit" className="mt-3 rounded-xl bg-[#EAB308] px-5 py-2.5 text-xs font-black text-[#0B5374]">Save Rule</button>
          </form>
        </div>
      </main>
    </div>
  );
}
