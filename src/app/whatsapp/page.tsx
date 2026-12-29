import { WhatsAppDashboard } from "@/components/WhatsAppDashboard";

const TEMPLATES = [
  {
    "id": "order",
    "title": "Order Confirmed & Advance Receipt",
    "trigger": "New Order",
    "enabled": true,
    "message": "Hi {customerName}, your {garmentType} order ({orderCode}) at {shopName} is confirmed! Due date: {dueDate}. Balance: ₹{balance}."
  },
  {
    "id": "trial",
    "title": "Trial Fitting Reminder",
    "trigger": "Stage: TRIAL",
    "enabled": true,
    "message": "Hi {customerName}, your garment ({orderCode}) is ready for trial fitting at {shopName}. Please visit today!"
  },
  {
    "id": "ready",
    "title": "Ready for Pickup",
    "trigger": "Stage: READY",
    "enabled": true,
    "message": "Great news {customerName}! Your order {orderCode} is stitched & ready at {shopName}. Balance due: ₹{balance}."
  },
  {
    "id": "autoreply",
    "title": "Boutique Auto-Reply",
    "trigger": "Inbound Message",
    "enabled": true,
    "message": "Welcome to {shopName}! Send your order code (e.g. ET-1041) to check stitching status or trial slots."
  }
];

export default function WhatsAppPage() {
  return (
    <WhatsAppDashboard
      appKey="eazitailor"
      appName="EaziTailor"
      defaultShopName="Bluefern boutique"
      defaultTemplates={TEMPLATES}
    />
  );
}
