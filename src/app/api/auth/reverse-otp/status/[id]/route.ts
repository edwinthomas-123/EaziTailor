import { NextResponse } from "next/server";
import { challenges, safeEq, sha256 } from "@/lib/waReverseOtpStore";

export async function GET(req: Request, context: { params: Promise<{ id: string }> }) {
  const auth = req.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Not found" }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  const { id } = await context.params;
  const rec = challenges.get(id);
  if (!rec || !safeEq(rec.pollHash, sha256(auth.slice(7)))) {
    return NextResponse.json({ error: "Not found" }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  const now = Math.floor(Date.now() / 1000);
  const status = rec.verifiedAt !== null ? "verified" : rec.expiresAt <= now ? "expired" : "pending";
  return NextResponse.json({ status }, { headers: { "Cache-Control": "no-store" } });
}
