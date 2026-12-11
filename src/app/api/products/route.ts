import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "未登入" }, { status: 401 });
  const organizationId = (session.user as any).organizationId as string;
  const products = await prisma.product.findMany({
    where: { organizationId },
    include: { insurer: true },
    orderBy: { createdAt: "desc" }
  });
  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "未登入" }, { status: 401 });
  const organizationId = (session.user as any).organizationId as string;
  const { insurerId, name, category, currency, notes } = await req.json();
  if (!insurerId || !name) return NextResponse.json({ error: "請選擇保險公司並填寫產品名稱" }, { status: 400 });

  // 確認呢個 insurer 真係屬於同一間公司，防止跨公司亂改資料
  const insurer = await prisma.insurer.findFirst({ where: { id: insurerId, organizationId } });
  if (!insurer) return NextResponse.json({ error: "保險公司不存在或不屬於你公司" }, { status: 403 });

  const product = await prisma.product.create({
    data: { organizationId, insurerId, name, category: category || "其他", currency, notes }
  });
  return NextResponse.json({ product });
}
