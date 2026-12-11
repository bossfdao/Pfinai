import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { stripe, PLAN_PRICE_IDS } from "@/lib/stripe";

// POST { plan: "starter" | "pro" } — 幫當前登入用戶所屬嘅 Organization 開一個 Stripe Checkout
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "未登入" }, { status: 401 });

  const { plan } = await req.json();
  const priceId = PLAN_PRICE_IDS[plan as keyof typeof PLAN_PRICE_IDS];
  if (!priceId) return NextResponse.json({ error: "無效方案" }, { status: 400 });

  const organizationId = (session.user as any).organizationId as string;
  const org = await prisma.organization.findUnique({ where: { id: organizationId } });
  if (!org) return NextResponse.json({ error: "搵唔到公司資料" }, { status: 404 });

  let customerId = org.stripeCustomerId;
  if (!customerId) {
    const customer = await stripe.customers.create({ name: org.name, metadata: { organizationId } });
    customerId = customer.id;
    await prisma.organization.update({ where: { id: organizationId }, data: { stripeCustomerId: customerId } });
  }

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?checkout=success`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?checkout=cancelled`,
    metadata: { organizationId }
  });

  return NextResponse.json({ url: checkoutSession.url });
}
