import crypto from "crypto";
import { NextResponse } from "next/server";
import { VERIFY_CMD, challenges, cleanDigits, getWaEnv, safeEq, seenEvents, sha256 } from "@/lib/waReverseOtpStore";

export async function GET(req: Request) {
  const env = getWaEnv();
  const q = new URL(req.url).searchParams;
  if (q.get("hub.mode") === "subscribe" && env.verifyToken && safeEq(q.get("hub.verify_token") || "", env.verifyToken) && q.get("hub.challenge") !== null) {
    return new NextResponse(q.get("hub.challenge")!, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

export async function POST(req: Request) {
  const env = getWaEnv();
  if (!env.appSecret || !env.phoneNumberId) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }
  const raw = Buffer.from(await req.arrayBuffer());
  if (raw.length > 1024 * 1024) return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  const expected = "sha256=" + crypto.createHmac("sha256", env.appSecret).update(raw).digest("hex");
  if (!safeEq(expected, req.headers.get("x-hub-signature-256") || "")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  let payload: { object?: string; entry?: Array<{ changes?: Array<{ field?: string; value?: { metadata?: { phone_number_id?: string }; messages?: Array<{ id?: string; from?: unknown; type?: string; text?: { body?: string } }> } }> }> };
  try { payload = JSON.parse(raw.toString("utf8")); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  if (payload?.object !== "whatsapp_business_account") return NextResponse.json({ ok: true });

  const now = Math.floor(Date.now() / 1000);
  for (const entry of payload.entry || []) {
    for (const change of entry.changes || []) {
      if (change.field !== "messages" || change.value?.metadata?.phone_number_id !== env.phoneNumberId) continue;
      for (const msg of change.value.messages || []) {
        if (msg.type !== "text" || typeof msg.id !== "string" || !msg.id) continue;
        if (seenEvents.has(msg.id)) continue;
        seenEvents.add(msg.id);
        // Never infer phone from BSUID (user_id) or text body!
        const sender = typeof msg.from === "string" ? cleanDigits(msg.from) : null;
        const match = VERIFY_CMD.exec(typeof msg.text?.body === "string" ? msg.text.body.trim() : "");
        if (!sender || !match) continue;
        const codeHash = sha256(match[1].toLowerCase());
        for (const rec of challenges.values()) {
          if (rec.codeHash === codeHash && rec.phone === sender && rec.expiresAt > now && rec.verifiedAt === null) {
            rec.verifiedAt = now;
          }
        }
      }
    }
  }
  return NextResponse.json({ ok: true });
}
