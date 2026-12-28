import { prisma } from "./prisma";

export async function ensureSeeded() {
  const count = await prisma.tailorClient.count();
  if (count > 0) return;

  const c1 = await prisma.tailorClient.create({
    data: {
      name: "Meera Krishnan",
      phone: "9847055661",
      garmentPref: "Bridal Lehenga & Blouse",
      chest: 35,
      waist: 28.5,
      hip: 38,
      shoulder: 14,
      sleeve: 11,
      length: 42,
      notes: "Deep U-back with gold latkan",
    },
  });

  const c2 = await prisma.tailorClient.create({
    data: {
      name: "Arjun Pillai",
      phone: "9847066772",
      garmentPref: "3-Piece Linen Suit",
      chest: 40,
      waist: 34,
      hip: 41,
      shoulder: 17.5,
      sleeve: 24.5,
      length: 30,
      notes: "Slim tapered trouser fit",
    },
  });

  await prisma.tailorOrder.createMany({
    data: [
      {
        orderCode: "ET-1041",
        clientId: c1.id,
        garmentType: "Velvet Zari Blouse",
        fabricNote: "Emerald Silk Velvet (1.5m)",
        karigarName: "Master Salim",
        stage: "STITCHING",
        dueDate: "2026-12-31",
        totalAmount: 3800,
        advancePaid: 1500,
      },
      {
        orderCode: "ET-1042",
        clientId: c2.id,
        garmentType: "Bespoke Linen Blazer",
        fabricNote: "Italian Oatmeal Linen (2.5m)",
        karigarName: "Rafiullah",
        stage: "READY",
        dueDate: "2026-12-29",
        totalAmount: 7500,
        advancePaid: 3500,
      },
      {
        orderCode: "ET-1043",
        clientId: c1.id,
        garmentType: "Organza Festive Kurta",
        fabricNote: "Sky Blue Organza (3m)",
        karigarName: "Anitha",
        stage: "MEASURED",
        dueDate: "2027-01-03",
        totalAmount: 2900,
        advancePaid: 1000,
      },
    ],
  });

  await prisma.fabricStock.createMany({
    data: [
      { name: "Mulberry Raw Silk", color: "Deep Teal", meters: 24.5, pricePerM: 650 },
      { name: "Pure Linen 60s", color: "Ice Mist", meters: 18.0, pricePerM: 820 },
      { name: "Banarasi Brocade", color: "Marigold Gold", meters: 9.5, pricePerM: 1250 },
    ],
  });
}
