"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Building2, CheckCircle2, ImagePlus, Save, Trash2 } from "lucide-react";

export interface ShopSettings {
  shopName: string;
  tagline: string;
  logoDataUrl: string;
  phone: string;
  address: string;
  currency: string;
  taxPercent: string;
  hours: string;
  receiptFooter: string;
}

/** Always ensures the first letter of the shop name is capitalized */
export function capitalizeShopFirst(name: string): string {
  if (!name) return "";
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function ShopSettingsDashboard({
  appKey,
  appName,
  defaultShopName,
  defaultTagline,
}: {
  appKey: string;
  appName: string;
  defaultShopName: string;
  defaultTagline: string;
}) {
  const storageKey = `eazi_shop_settings_${appKey}`;
  const [form, setForm] = useState<ShopSettings>({
    shopName: capitalizeShopFirst(defaultShopName),
    tagline: defaultTagline,
    logoDataUrl: "",
    phone: "9847011223",
    address: "MG Road, Kochi, Kerala",
    currency: "₹",
    taxPercent: "5",
    hours: "9:00 AM – 9:30 PM",
    receiptFooter: "Thank you for visiting! Powered by EaziBusiness.",
  });
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setForm((prev) => ({ ...prev, ...JSON.parse(saved) }));
    } catch {}
  }, [storageKey]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, logoDataUrl: String(reader.result || "") }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = {
      ...form,
      shopName: capitalizeShopFirst(form.shopName.trim()),
    };
    setForm(cleaned);
    localStorage.setItem(storageKey, JSON.stringify(cleaned));
    window.dispatchEvent(new Event("eazi-shop-settings-updated"));
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  const initials = (form.shopName || appName)
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#E3EBF0] pb-16 text-[#0B5374]">
      <header className="sticky top-0 z-30 bg-[#0B5374] text-white shadow-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-base font-extrabold">{appName} — Shop Settings</h1>
              <p className="text-[11px] text-[#99DBE5]">Edit Shop Name (Auto-Capitalized), Logo &amp; Business Preferences</p>
            </div>
          </div>
          {savedToast && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAB308] px-3.5 py-1 text-xs font-black text-[#0B5374]">
              <CheckCircle2 className="h-3.5 w-3.5" /> Saved!
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-6">
        <form onSubmit={handleSave} className="space-y-5">
          {/* Brand Identity Card */}
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-black">
              <Building2 className="h-5 w-5 text-[#5CB2C7]" /> Brand Identity &amp; Logo
            </h2>

            <div className="mt-5 flex flex-wrap items-center gap-5">
              <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-3xl border-2 border-[#99DBE5] bg-[#0B5374] text-2xl font-black text-[#EAB308] shadow-md">
                {form.logoDataUrl ? (
                  <img src={form.logoDataUrl} alt="Shop Logo" className="h-full w-full object-cover" />
                ) : (
                  initials
                )}
              </div>
              <div className="space-y-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0B5374] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0B5374]/90">
                  <ImagePlus className="h-4 w-4 text-[#EAB308]" /> Upload Shop Logo
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
                {form.logoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, logoDataUrl: "" }))}
                    className="ml-2 inline-flex items-center gap-1 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                )}
                <p className="text-[11px] text-[#0B5374]/65">PNG, JPG, SVG or WebP. Shown live in your app header &amp; receipts.</p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-extrabold">
                Shop Name (First Letter Auto-Capitalized)
                <input
                  required
                  value={form.shopName}
                  onChange={(e) => setForm((p) => ({ ...p, shopName: capitalizeShopFirst(e.target.value) }))}
                  className="mt-1.5 w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3.5 py-2.5 text-sm font-bold outline-none focus:border-[#0B5374]"
                />
              </label>
              <label className="text-xs font-extrabold">
                Tagline / Subtitle
                <input
                  value={form.tagline}
                  onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B5374]"
                />
              </label>
            </div>
          </div>

          {/* Business Details */}
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-base font-black">Contact, Tax &amp; Receipt Preferences</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-extrabold">
                Shop WhatsApp / Phone
                <input value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} className="mt-1.5 w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3.5 py-2.5 font-mono text-sm" />
              </label>
              <label className="text-xs font-extrabold">
                Business Hours
                <input value={form.hours} onChange={(e) => setForm((p) => ({ ...p, hours: e.target.value }))} className="mt-1.5 w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3.5 py-2.5 text-sm" />
              </label>
              <label className="text-xs font-extrabold sm:col-span-2">
                Shop Address
                <input value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} className="mt-1.5 w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3.5 py-2.5 text-sm" />
              </label>
              <label className="text-xs font-extrabold">
                Currency Symbol
                <select value={form.currency} onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))} className="mt-1.5 w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3.5 py-2.5 text-sm font-bold">
                  <option value="₹">₹ (INR)</option>
                  <option value="$">$ (USD)</option>
                  <option value="€">€ (EUR)</option>
                  <option value="£">£ (GBP)</option>
                </select>
              </label>
              <label className="text-xs font-extrabold">
                Default Tax / GST %
                <input type="number" min={0} max={28} value={form.taxPercent} onChange={(e) => setForm((p) => ({ ...p, taxPercent: e.target.value }))} className="mt-1.5 w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3.5 py-2.5 font-mono text-sm" />
              </label>
              <label className="text-xs font-extrabold sm:col-span-2">
                Receipt / Invoice Footer Note
                <input value={form.receiptFooter} onChange={(e) => setForm((p) => ({ ...p, receiptFooter: e.target.value }))} className="mt-1.5 w-full rounded-xl border border-[#99DBE5] bg-[#E3EBF0]/40 px-3.5 py-2.5 text-sm" />
              </label>
            </div>
          </div>

          <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#EAB308] py-4 text-sm font-black text-[#0B5374] shadow-lg transition hover:brightness-95">
            <Save className="h-4 w-4" /> Save All Shop Settings
          </button>
        </form>
      </main>
    </div>
  );
}
