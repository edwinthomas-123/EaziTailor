"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Layers,
  MessageCircle,
  Plus,
  RefreshCw,
  Ruler,
  Scissors,
  Search,
  Sparkles,
  UserCheck,
} from "lucide-react";

interface TailorClient {
  id: string;
  name: string;
  phone: string;
  garmentPref: string;
  chest: number;
  waist: number;
  hip: number;
  shoulder: number;
  sleeve: number;
  length: number;
  notes?: string | null;
}

interface TailorOrder {
  id: string;
  orderCode: string;
  garmentType: string;
  fabricNote: string;
  karigarName: string;
  stage: string;
  dueDate: string;
  totalAmount: number;
  advancePaid: number;
  client: TailorClient;
}

interface FabricStock {
  id: string;
  name: string;
  color: string;
  meters: number;
  pricePerM: number;
}

const STAGES = ["MEASURED", "CUTTING", "STITCHING", "TRIAL", "READY", "DELIVERED"] as const;

export default function EaziTailorPage() {
  const [tab, setTab] = useState<"orders" | "measurements" | "new" | "fabrics">("orders");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clients, setClients] = useState<TailorClient[]>([]);
  const [orders, setOrders] = useState<TailorOrder[]>([]);
  const [fabrics, setFabrics] = useState<FabricStock[]>([]);
  const [stageFilter, setStageFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  // New Client Measurement state
  const [cName, setCName] = useState("");
  const [cPhone, setCPhone] = useState("");
  const [cPref, setCPref] = useState("Designer Kurta");
  const [chest, setChest] = useState("36");
  const [waist, setWaist] = useState("30");
  const [hip, setHip] = useState("38");
  const [shoulder, setShoulder] = useState("14.5");
  const [sleeve, setSleeve] = useState("22");
  const [length, setLength] = useState("40");

  // New Order state
  const [selectedClientId, setSelectedClientId] = useState("");
  const [garmentType, setGarmentType] = useState("");
  const [fabricNote, setFabricNote] = useState("");
  const [karigarName, setKarigarName] = useState("Master Salim");
  const [dueDate, setDueDate] = useState("2027-01-05");
  const [totalAmount, setTotalAmount] = useState("3200");
  const [advancePaid, setAdvancePaid] = useState("1000");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tailor", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load boutique data");
      const data = await res.json();
      setClients(data.clients || []);
      setOrders(data.orders || []);
      setFabrics(data.fabrics || []);
      if (data.clients?.length && !selectedClientId) {
        setSelectedClientId(data.clients[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  }, [selectedClientId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const advanceStage = async (order: TailorOrder) => {
    const idx = STAGES.indexOf(order.stage as (typeof STAGES)[number]);
    if (idx < 0 || idx === STAGES.length - 1) return;
    const nextStage = STAGES[idx + 1];
    const res = await fetch("/api/tailor/order", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId: order.id, stage: nextStage }),
    });
    if (res.ok) {
      notify(`${order.orderCode} moved to ${nextStage}`);
      loadData();
    }
  };

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/tailor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "CLIENT",
        name: cName,
        phone: cPhone,
        garmentPref: cPref,
        chest: Number(chest),
        waist: Number(waist),
        hip: Number(hip),
        shoulder: Number(shoulder),
        sleeve: Number(sleeve),
        length: Number(length),
      }),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || "Could not save client");
    setCName("");
    setCPhone("");
    setSelectedClientId(data.client.id);
    notify(`Saved measurements for ${data.client.name}`);
    loadData();
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/tailor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "ORDER",
        clientId: selectedClientId,
        garmentType,
        fabricNote,
        karigarName,
        dueDate,
        totalAmount: Number(totalAmount),
        advancePaid: Number(advancePaid),
      }),
    });
    const data = await res.json();
    if (!res.ok) return notify(data.error || "Could not create order");
    setGarmentType("");
    setFabricNote("");
    notify(`Order ${data.order.orderCode} created!`);
    setTab("orders");
    loadData();
  };

  const filteredOrders = orders.filter((o) => {
    const matchesStage = stageFilter === "ALL" || o.stage === stageFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      o.orderCode.toLowerCase().includes(q) ||
      o.garmentType.toLowerCase().includes(q) ||
      o.client.name.toLowerCase().includes(q);
    return matchesStage && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#E3EBF0] pb-24">
      <header className="sticky top-0 z-30 bg-[#0B5374] text-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAB308] text-[#0B5374]">
              <Scissors className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold">EaziTailor</h1>
              <p className="text-[11px] text-[#99DBE5]">
                Boutique, Measurements & Karigar Tracker • Preview Mode
              </p>
            </div>
          </div>

          <button
            onClick={() => setTab("new")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#EAB308] px-4 py-1.5 text-xs font-extrabold text-[#0B5374]"
          >
            <Plus className="h-4 w-4" /> New Order
          </button>
        </div>
      </header>

      {toast && (
        <div className="fixed left-1/2 top-16 z-50 -translate-x-1/2 rounded-full bg-[#0B5374] px-5 py-2 text-xs font-bold text-white shadow-xl ring-2 ring-[#EAB308]">
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 pt-5">
        {loading ? (
          <div className="grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-44 animate-pulse rounded-3xl bg-white/80" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl bg-white p-8 text-center">
            <p className="text-sm font-bold text-red-600">{error}</p>
            <button onClick={loadData} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#0B5374] px-4 py-2 text-xs font-bold text-white">
              <RefreshCw className="h-4 w-4" /> Retry
            </button>
          </div>
        ) : (
          <>
            {/* KPI Strip */}
            <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <p className="text-xs font-semibold text-[#5CB2C7]">Active Orders</p>
                <p className="mt-1 font-mono text-2xl font-black text-[#0B5374]">
                  {orders.filter((o) => o.stage !== "DELIVERED").length}
                </p>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <p className="text-xs font-semibold text-[#5CB2C7]">Ready for Trial/Pickup</p>
                <p className="mt-1 font-mono text-2xl font-black text-[#EAB308]">
                  {orders.filter((o) => o.stage === "READY" || o.stage === "TRIAL").length}
                </p>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <p className="text-xs font-semibold text-[#5CB2C7]">Measurement Profiles</p>
                <p className="mt-1 font-mono text-2xl font-black text-[#0B5374]">{clients.length}</p>
              </div>
              <div className="rounded-2xl bg-[#0B5374] p-4 text-white shadow-sm">
                <p className="text-xs font-semibold text-[#99DBE5]">Pending Balance</p>
                <p className="mt-1 font-mono text-2xl font-black">
                  ₹{orders.reduce((s, o) => s + (o.totalAmount - o.advancePaid), 0).toLocaleString()}
                </p>
              </div>
            </div>

            {tab === "orders" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {["ALL", ...STAGES].map((st) => (
                      <button
                        key={st}
                        onClick={() => setStageFilter(st)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                          stageFilter === st
                            ? "bg-[#0B5374] text-white"
                            : "bg-white text-[#0B5374] hover:bg-[#99DBE5]/50"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#5CB2C7]" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search order or client..."
                      className="w-full rounded-full bg-white py-2 pl-9 pr-4 text-xs outline-none ring-1 ring-[#99DBE5]"
                    />
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="rounded-3xl bg-white p-10 text-center">
                    <ClipboardList className="mx-auto h-10 w-10 text-[#5CB2C7]" />
                    <p className="mt-2 font-bold text-[#0B5374]">No tailoring orders in this stage</p>
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {filteredOrders.map((order) => {
                      const balance = order.totalAmount - order.advancePaid;
                      const isReady = order.stage === "READY";
                      return (
                        <div key={order.id} className="flex flex-col justify-between rounded-3xl bg-white p-5 shadow-sm">
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-xs font-extrabold text-[#5CB2C7]">
                                {order.orderCode}
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                                  isReady
                                    ? "bg-[#EAB308] text-[#0B5374]"
                                    : "bg-[#99DBE5]/60 text-[#0B5374]"
                                }`}
                              >
                                {order.stage}
                              </span>
                            </div>
                            <h3 className="mt-2 text-base font-extrabold text-[#0B5374]">
                              {order.garmentType}
                            </h3>
                            <p className="text-xs font-semibold text-[#0B5374]/75">
                              {order.client.name} • {order.client.phone}
                            </p>
                            <p className="mt-2 rounded-xl bg-[#E3EBF0]/60 px-3 py-2 text-xs text-[#0B5374]">
                              Fabric: {order.fabricNote}
                            </p>
                            <div className="mt-3 flex items-center justify-between text-xs">
                              <span className="text-[#0B5374]/65">Karigar: <strong>{order.karigarName}</strong></span>
                              <span className="font-mono font-bold text-[#0B5374]">Due {order.dueDate}</span>
                            </div>
                          </div>

                          <div className="mt-4 border-t border-[#E3EBF0] pt-3">
                            <div className="flex items-center justify-between text-xs">
                              <span>Total: ₹{order.totalAmount}</span>
                              <span className="font-bold text-[#0B5374]">Balance: ₹{balance}</span>
                            </div>
                            <div className="mt-3 flex gap-2">
                              {order.stage !== "DELIVERED" && (
                                <button
                                  onClick={() => advanceStage(order)}
                                  className="flex-1 rounded-xl bg-[#0B5374] py-2 text-xs font-bold text-white hover:bg-[#0B5374]/90"
                                >
                                  Move to Next Stage
                                </button>
                              )}
                              <a
                                href={`https://wa.me/91${order.client.phone}?text=${encodeURIComponent(
                                  `Hi ${order.client.name}, your ${order.garmentType} (${order.orderCode}) is currently ${order.stage}.`
                                )}`}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center justify-center rounded-xl bg-[#99DBE5] px-3 py-2 text-[#0B5374]"
                                title="Notify on WhatsApp"
                              >
                                <MessageCircle className="h-4 w-4" />
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {tab === "measurements" && (
              <div className="grid gap-4 md:grid-cols-2">
                {clients.map((c) => (
                  <div key={c.id} className="rounded-3xl bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-extrabold text-[#0B5374]">{c.name}</h3>
                        <p className="font-mono text-xs text-[#5CB2C7]">{c.phone} • {c.garmentPref}</p>
                      </div>
                      <UserCheck className="h-5 w-5 text-[#EAB308]" />
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                      {[
                        ["Chest", `${c.chest}"`],
                        ["Waist", `${c.waist}"`],
                        ["Hip", `${c.hip}"`],
                        ["Shoulder", `${c.shoulder}"`],
                        ["Sleeve", `${c.sleeve}"`],
                        ["Length", `${c.length}"`],
                      ].map(([k, v]) => (
                        <div key={k} className="rounded-2xl bg-[#E3EBF0]/60 p-2.5">
                          <p className="text-[10px] font-bold uppercase text-[#5CB2C7]">{k}</p>
                          <p className="font-mono text-sm font-black text-[#0B5374]">{v}</p>
                        </div>
                      ))}
                    </div>
                    {c.notes && (
                      <p className="mt-3 text-xs text-[#0B5374]/75">Note: {c.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {tab === "new" && (
              <div className="grid gap-5 md:grid-cols-2">
                <form onSubmit={handleSaveClient} className="rounded-3xl bg-white p-6 shadow-sm">
                  <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0B5374]">
                    <Ruler className="h-5 w-5 text-[#5CB2C7]" /> 1. Client & Body Measurements
                  </h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <input required placeholder="Client Name" value={cName} onChange={(e) => setCName(e.target.value)} className="rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2 text-sm" />
                    <input required maxLength={10} placeholder="10-digit Phone" value={cPhone} onChange={(e) => setCPhone(e.target.value.replace(/\D/g, ""))} className="rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2 text-sm font-mono" />
                    <input placeholder="Garment Preference" value={cPref} onChange={(e) => setCPref(e.target.value)} className="sm:col-span-2 rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2 text-sm" />
                    {[
                      ["Chest (in)", chest, setChest],
                      ["Waist (in)", waist, setWaist],
                      ["Hip (in)", hip, setHip],
                      ["Shoulder (in)", shoulder, setShoulder],
                      ["Sleeve (in)", sleeve, setSleeve],
                      ["Length (in)", length, setLength],
                    ].map(([label, val, setter]) => (
                      <label key={label as string} className="text-xs font-bold text-[#0B5374]">
                        {label as string}
                        <input
                          type="number"
                          step="0.5"
                          value={val as string}
                          onChange={(e) => (setter as (v: string) => void)(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2 font-mono text-sm"
                        />
                      </label>
                    ))}
                  </div>
                  <button type="submit" className="mt-4 w-full rounded-xl bg-[#0B5374] py-3 text-sm font-bold text-white">
                    Save Measurement Profile
                  </button>
                </form>

                <form onSubmit={handleCreateOrder} className="rounded-3xl bg-white p-6 shadow-sm">
                  <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0B5374]">
                    <Sparkles className="h-5 w-5 text-[#EAB308]" /> 2. Create Tailoring Order
                  </h2>
                  <div className="mt-4 space-y-3">
                    <select
                      value={selectedClientId}
                      onChange={(e) => setSelectedClientId(e.target.value)}
                      className="w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2.5 text-sm font-semibold"
                    >
                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.phone})
                        </option>
                      ))}
                    </select>
                    <input required placeholder="Garment Type (e.g. Bridal Blouse)" value={garmentType} onChange={(e) => setGarmentType(e.target.value)} className="w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2.5 text-sm" />
                    <input required placeholder="Fabric & Design Note" value={fabricNote} onChange={(e) => setFabricNote(e.target.value)} className="w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2.5 text-sm" />
                    <div className="grid grid-cols-2 gap-3">
                      <input placeholder="Karigar / Tailor" value={karigarName} onChange={(e) => setKarigarName(e.target.value)} className="rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2.5 text-sm" />
                      <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2.5 text-sm" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <input type="number" placeholder="Total ₹" value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} className="rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2.5 font-mono text-sm" />
                      <input type="number" placeholder="Advance ₹" value={advancePaid} onChange={(e) => setAdvancePaid(e.target.value)} className="rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3 py-2.5 font-mono text-sm" />
                    </div>
                    <button type="submit" className="w-full rounded-xl bg-[#EAB308] py-3 text-sm font-extrabold text-[#0B5374]">
                      Create Order & Start Stitching
                    </button>
                  </div>
                </form>
              </div>
            )}

            {tab === "fabrics" && (
              <div className="grid gap-4 md:grid-cols-3">
                {fabrics.map((f) => (
                  <div key={f.id} className="rounded-3xl bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-[#99DBE5]/50 px-3 py-1 text-xs font-bold text-[#0B5374]">
                        {f.color}
                      </span>
                      <CheckCircle2 className="h-4 w-4 text-[#5CB2C7]" />
                    </div>
                    <h3 className="mt-3 text-base font-extrabold text-[#0B5374]">{f.name}</h3>
                    <div className="mt-3 flex items-baseline justify-between">
                      <span className="font-mono text-xl font-black text-[#0B5374]">{f.meters}m</span>
                      <span className="font-mono text-xs font-bold text-[#5CB2C7]">₹{f.pricePerM}/m</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <nav className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#0B5374] p-1.5 text-white shadow-2xl">
        {[
          { key: "orders", label: "Orders", icon: ClipboardList },
          { key: "measurements", label: "Measure", icon: Ruler },
          { key: "new", label: "Add", icon: Plus },
          { key: "fabrics", label: "Fabrics", icon: Layers },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key as typeof tab)}
            className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === key ? "bg-[#EAB308] text-[#0B5374]" : "text-[#99DBE5] hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
