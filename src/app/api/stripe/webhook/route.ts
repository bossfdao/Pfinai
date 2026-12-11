import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";

// Stripe webhook：訂閱狀態有變（成功過數／取消／逾期）會call呢度
// 設定方法：Stripe Dashboard → Developers → Webhooks → 加呢個網址 /api/stripe/webhook
export async function POST(req: Request) {
  const body = await req.text();
  const sig = headers().get("stripe-signature")!;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook簽署驗證失敗: ${err.message}` }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "customer.subscription.updated":
    case "customer.subscription.created": {
      const sub = event.data.object as any;
      const organizationId = sub.metadata?.organizationId;
      if (organizationId) {
        await prisma.organization.update({
          where: { id: organizationId },
          data: { subscriptionStatus: "ACTIVE" }
        });
      }
      break;
    }
    case "customer.subscription.deleted": {
      const sub = event.data.object as any;
      const organizationId = sub.metadata?.organizationId;
      if (organizationId) {
        await prisma.organization.update({
          where: { id: organizationId },
          data: { subscriptionStatus: "CANCELED" }
        });
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
