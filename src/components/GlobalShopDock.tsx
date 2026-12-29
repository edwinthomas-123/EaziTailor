"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogIn, MessageCircle, Settings } from "lucide-react";

export function GlobalShopDock() {
  const pathname = usePathname();
  const [waConnected, setWaConnected] = useState(false);
  const [shopName, setShopName] = useState("");
  const [logo, setLogo] = useState("");

  useEffect(() => {
    const sync = () => {
      try {
        const wa = localStorage.getItem("eazi_wa_eazitailor");
        if (wa) setWaConnected(Boolean(JSON.parse(wa).connected));
        const st = localStorage.getItem("eazi_shop_settings_eazitailor");
        if (st) {
          const parsed = JSON.parse(st);
          setShopName(parsed.shopName || "");
          setLogo(parsed.logoDataUrl || "");
        }
      } catch {}
    };
    sync();
    window.addEventListener("eazi-shop-settings-updated", sync);
    return () => window.removeEventListener("eazi-shop-settings-updated", sync);
  }, []);

  if (pathname === "/whatsapp" || pathname === "/settings" || pathname === "/login") return null;

  return (
    <div className="fixed right-3 top-16 z-40 flex items-center gap-1.5 rounded-full bg-[#0B5374]/95 p-1.5 text-white shadow-xl ring-1 ring-[#99DBE5]/50 backdrop-blur-md">
      {shopName && (
        <span className="hidden items-center gap-1.5 pl-2 pr-1 text-[11px] font-bold text-[#99DBE5] md:inline-flex">
          {logo && <img src={logo} alt="" className="h-4 w-4 rounded-full object-cover" />}
          {shopName}
        </span>
      )}
      <Link
        href="/login"
        className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-[#0B5374] hover:brightness-95"
      >
        <LogIn className="h-3.5 w-3.5" />
        Login
      </Link>
      <Link
        href="/whatsapp"
        className="inline-flex items-center gap-1 rounded-full bg-[#5CB2C7] px-2.5 py-1.5 text-[11px] font-extrabold text-[#0B5374] hover:brightness-105"
      >
        <span className={`h-2 w-2 rounded-full ${waConnected ? "bg-emerald-400 ring-2 ring-white" : "bg-[#0B5374]/50"}`} />
        <MessageCircle className="h-3.5 w-3.5" />
        WA
      </Link>
      <Link
        href="/settings"
        className="inline-flex items-center gap-1 rounded-full bg-[#EAB308] px-2.5 py-1.5 text-[11px] font-extrabold text-[#0B5374] hover:brightness-105"
      >
        <Settings className="h-3.5 w-3.5" />
        Settings
      </Link>
    </div>
  );
}
