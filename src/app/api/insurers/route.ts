import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "未登入" }, { status: 401 });
  const organizationId = (session.user as any).organizationId as string;
  const insurers = await prisma.insurer.findMany({
    where: { organizationId },
    orderBy: { createdAt: "desc" }
  });
  return NextResponse.json({ insurers });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "未登入" }, { status: 401 });
  const organizationId = (session.user as any).organizationId as string;
  const { name, category, notes } = await req.json();
  if (!name) return NextResponse.json({ error: "請填寫保險公司名稱" }, { status: 400 });
  const insurer = await prisma.insurer.create({
    data: { organizationId, name, category: category || "其他／地區性保險公司", notes }
  });
  return NextResponse.json({ insurer });
}
