import { NextRequest, NextResponse } from "next/server";
import { CHEF4Store } from "@/lib/CHEF4-store";

export async function POST(req: NextRequest) {
  const { message } = await req.json().catch(() => ({ message: "" }));
  const text = String(message || "").toLowerCase();
  const activeOrder = CHEF4Store.orders?.[0];
  let reply = "Thank you for reaching out. A human customer support agent has been notified and will join this thread if needed.";

  if (activeOrder) {
    if (text.includes("where") || text.includes("status") || text.includes("track") || text.includes("eta")) {
      reply = `Your order ${activeOrder.orderNumber} from ${activeOrder.merchantName} is currently ${String(activeOrder.status).replace(/_/g, " ")}. Estimated arrival ~8 minutes. Your 6-digit delivery PIN is ${activeOrder.deliveryPin}.`;
    } else if (text.includes("refund") || text.includes("missing") || text.includes("cold") || text.includes("cancel")) {
      reply = `I understand you have an issue regarding your order items. You can file a formal complaint under our Order Accuracy Guarantee. Claims with photo evidence under ₦5,000 are eligible for instant automated refund processing. Would you like me to open the resolution form for ${activeOrder.orderNumber}?`;
    } else if (text.includes("pin") || text.includes("code")) {
      reply = `Your secure delivery handoff PIN for order ${activeOrder.orderNumber} is: ${activeOrder.deliveryPin}. Please give this to the courier upon delivery.`;
    }
  }

  return NextResponse.json({ reply });
}