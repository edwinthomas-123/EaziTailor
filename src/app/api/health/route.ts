import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const start = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "healthy", app: "eazitailor", dbLatencyMs: Date.now() - start, uptimeSec: Math.round(process.uptime()) });
  } catch {
    return NextResponse.json({ status: "degraded" }, { status: 503 });
  }
}
