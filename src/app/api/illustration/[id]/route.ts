import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computePfEffect } from "@/lib/pfCalc";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "未登入" }, { status: 401 });
  const organizationId = (session.user as any).organizationId as string;

  const item = await prisma.illustrationCase.findFirst({
    where: { id: params.id, organizationId }
  });
  if (!item) return NextResponse.json({ error: "搵唔到呢個case" }, { status: 404 });

  const yearlyData = (item.yearlyData as any[]) || [];
  const effect =
    item.annualPremium && item.premiumTermYears
      ? computePfEffect(yearlyData, {
          annualPremium: item.annualPremium,
          premiumTermYears: item.premiumTermYears,
          financingRatio: item.financingRatio ?? 0.8,
          referenceRate: item.referenceRate ?? 0.055
        })
      : [];

  return NextResponse.json({ case: item, effect });
}

// 業務員喺AI建議書畫面調整「融資成數」／「參考利率」等假設，或者將case標記做已核對/已套用
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "未登入" }, { status: 401 });
  const organizationId = (session.user as any).organizationId as string;

  const existing = await prisma.illustrationCase.findFirst({
    where: { id: params.id, organizationId }
  });
  if (!existing) return NextResponse.json({ error: "搵唔到呢個case" }, { status: 404 });

  const body = await req.json();
  const allowed = [
    "clientLabel",
    "insurerName",
    "productName",
    "policyCurrency",
    "annualPremium",
    "premiumTermYears",
    "faceAmount",
    "financingRatio",
    "referenceRate",
    "yearlyData",
    "status"
  ] as const;

  const data: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in body) data[key] = body[key];
  }

  const updated = await prisma.illustrationCase.update({
    where: { id: params.id },
    data
  });
  return NextResponse.json({ case: updated });
}
