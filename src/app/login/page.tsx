import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { WhatsAppReverseOtpForm } from "@/components/WhatsAppReverseOtpForm";

export default function LoginPage() {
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
          Send a single-use code from your WhatsApp. Zero outbound SMS or dead redirects.
        </p>

        <div className="mt-6">
          <WhatsAppReverseOtpForm appName="EaziTailor" />
        </div>
      </div>
    </div>
  );
}
