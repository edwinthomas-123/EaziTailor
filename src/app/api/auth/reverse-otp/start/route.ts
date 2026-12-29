import crypto from "crypto";
import { NextResponse } from "next/server";
import { challenges, cleanDigits, getWaEnv, sha256 } from "@/lib/waReverseOtpStore";

export async function POST(req: Request) {
  const env = getWaEnv();
  const body = await req.json().catch(() => null);
  const phone = cleanDigits(body?.phone);
  if (!phone) {
    return NextResponse.json({ error: "Enter a valid international phone number (with country code)." }, { status: 400 });
  }
  if (!env.businessNumber || !env.phoneNumberId || !env.appSecret || !env.verifyToken) {
    return NextResponse.json(
      {
        error: "WhatsApp Reverse OTP needs Meta credentials (WA_BUSINESS_NUMBER, WA_PHONE_NUMBER_ID, META_APP_SECRET, WA_VERIFY_TOKEN) in this app's .env.",
        code: "NOT_CONFIGURED",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const now = Math.floor(Date.now() / 1000);
  // Basic rate limit: max 5 active challenges/hr per phone
  let recentCount = 0;
  for (const rec of challenges.values()) {
    if (rec.phone === phone && rec.createdAt > now - 3600) recentCount++;
  }
  if (recentCount >= 5) {
    return NextResponse.json({ error: "Too many verification attempts. Try again later." }, { status: 429 });
  }

  const id = crypto.randomBytes(16).toString("hex");
  const code = crypto.randomBytes(16).toString("hex");
  const pollToken = crypto.randomBytes(32).toString("base64url");
  challenges.set(id, {
    id,
    phone,
    codeHash: sha256(code),
    pollHash: sha256(pollToken),
    createdAt: now,
    expiresAt: now + 600,
    verifiedAt: null,
  });

  const url = `https://wa.me/${env.businessNumber}?text=${encodeURIComponent("VERIFY " + code)}`;
  return NextResponse.json({ id, poll_token: pollToken, url, expires_in: 600 }, { headers: { "Cache-Control": "no-store" } });
}
