import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "未登入" }, { status: 401 });
  const organizationId = (session.user as any).organizationId as string;

  const cases = await prisma.illustrationCase.findMany({
    where: { organizationId },
    orderBy: { createdAt: "desc" }
  });
  return NextResponse.json({ cases });
}
