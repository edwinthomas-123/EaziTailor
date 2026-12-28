import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const patchSchema = z.object({
  orderId: z.string().min(1),
  stage: z.enum(["MEASURED", "CUTTING", "STITCHING", "TRIAL", "READY", "DELIVERED"]).optional(),
  addPayment: z.number().min(0).optional(),
});

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
    }

    const existing = await prisma.tailorOrder.findUnique({ where: { id: parsed.data.orderId } });
    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const updated = await prisma.tailorOrder.update({
      where: { id: parsed.data.orderId },
      data: {
        ...(parsed.data.stage ? { stage: parsed.data.stage } : {}),
        ...(parsed.data.addPayment
          ? { advancePaid: Math.min(existing.totalAmount, existing.advancePaid + parsed.data.addPayment) }
          : {}),
      },
      include: { client: true },
    });

    return NextResponse.json({ order: updated });
  } catch (error) {
    console.error("PATCH /api/tailor/order failed:", error);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
