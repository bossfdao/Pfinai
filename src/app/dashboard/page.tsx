import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type InsurerRow = { id: string; name: string; category: string; createdAt: Date };
type ProductRow = { id: string; name: string; category: string; insurer: { name: string } };

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const organizationId = (session.user as any).organizationId as string;
  const [insurers, products] = await Promise.all([
    prisma.insurer.findMany({ where: { organizationId }, orderBy: { createdAt: "desc" } }),
    prisma.product.findMany({ where: { organizationId }, include: { insurer: true }, orderBy: { createdAt: "desc" } })
  ]);

  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: "48px 24px" }}>
      <h1 style={{ fontSize: 24 }}>後台管理</h1>
      <p style={{ color: "#A9BDAF" }}>歡迎返嚟，{session.user?.email}（角色：{(session.user as any).role}）</p>

      <Link
        href="/dashboard/illustration"
        style={{
          display: "inline-block",
          marginTop: 16,
          background: "#C9A869",
          color: "#0B1510",
          padding: "10px 20px",
          borderRadius: 6,
          fontSize: 14,
          fontWeight: 600,
          textDecoration: "none"
        }}
      >
        → AI抽單：上載保單計劃書生成建議書
      </Link>

      <h2 style={{ fontSize: 16, marginTop: 36, color: "#C9A869" }}>保險公司（{insurers.length}）</h2>
      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 10 }}>
        <thead>
          <tr style={{ textAlign: "left", color: "#71897A", fontSize: 12 }}>
            <th style={{ padding: 8 }}>名稱</th><th>分類</th><th>建立日期</th>
          </tr>
        </thead>
        <tbody>
          {insurers.map((i: InsurerRow) => (
            <tr key={i.id} style={{ borderTop: "1px solid #223" }}>
              <td style={{ padding: 8 }}>{i.name}</td>
              <td>{i.category}</td>
              <td>{i.createdAt.toISOString().slice(0, 10)}</td>
            </tr>
          ))}
          {insurers.length === 0 && (
            <tr><td colSpan={3} style={{ padding: 16, color: "#71897A", textAlign: "center" }}>未有保險公司資料</td></tr>
          )}
        </tbody>
      </table>

      <h2 style={{ fontSize: 16, marginTop: 36, color: "#C9A869" }}>產品（{products.length}）</h2>
      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 10 }}>
        <thead>
          <tr style={{ textAlign: "left", color: "#71897A", fontSize: 12 }}>
            <th style={{ padding: 8 }}>保險公司</th><th>產品名稱</th><th>分類</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p: ProductRow) => (
            <tr key={p.id} style={{ borderTop: "1px solid #223" }}>
              <td style={{ padding: 8 }}>{p.insurer.name}</td>
              <td>{p.name}</td>
              <td>{p.category}</td>
            </tr>
          ))}
          {products.length === 0 && (
            <tr><td colSpan={3} style={{ padding: 16, color: "#71897A", textAlign: "center" }}>未有產品資料</td></tr>
          )}
        </tbody>
      </table>
    </main>
  );
}
