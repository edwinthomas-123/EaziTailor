import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";

const createOrderSchema = z.object({
  type: z.literal("ORDER"),
  clientId: z.string().min(1),
  garmentType: z.string().trim().min(2),
  fabricNote: z.string().trim().min(2),
  karigarName: z.string().trim().min(2).default("Master Salim"),
  dueDate: z.string().min(4),
  totalAmount: z.number().min(50),
  advancePaid: z.number().min(0).default(0),
});

const createClientSchema = z.object({
  type: z.literal("CLIENT"),
  name: z.string().trim().min(2),
  phone: z.string().trim().regex(/^[0-9]{10}$/, "Enter a 10-digit phone number"),
  garmentPref: z.string().trim().default("Kurta / Blouse"),
  chest: z.number().min(15).max(80).default(36),
  waist: z.number().min(15).max(80).default(30),
  hip: z.number().min(15).max(80).default(38),
  shoulder: z.number().min(8).max(30).default(14.5),
  sleeve: z.number().min(4).max(35).default(22),
  length: z.number().min(10).max(70).default(40),
  notes: z.string().trim().optional(),
});

export async function GET() {
  try {
    await ensureSeeded();
    const [clients, orders, fabrics] = await Promise.all([
      prisma.tailorClient.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.tailorOrder.findMany({
        orderBy: { updatedAt: "desc" },
        include: { client: true },
      }),
      prisma.fabricStock.findMany({ orderBy: { name: "asc" } }),
    ]);
    return NextResponse.json({ clients, orders, fabrics });
  } catch (error) {
    console.error("GET /api/tailor failed:", error);
    return NextResponse.json({ error: "Failed to load tailoring data" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (body.type === "CLIENT") {
      const parsed = createClientSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid client" }, { status: 400 });
      }
      const { type: _, ...data } = parsed.data;
      const client = await prisma.tailorClient.upsert({
        where: { phone: data.phone },
        update: data,
        create: data,
      });
      return NextResponse.json({ client }, { status: 201 });
    }

    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid order" }, { status: 400 });
    }
    const { type: _, ...orderData } = parsed.data;
    const order = await prisma.tailorOrder.create({
      data: {
        ...orderData,
        orderCode: `ET-${Math.floor(1000 + Math.random() * 9000)}`,
        stage: "MEASURED",
      },
      include: { client: true },
    });
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("POST /api/tailor failed:", error);
    return NextResponse.json({ error: "Failed to save record" }, { status: 500 });
  }
}
