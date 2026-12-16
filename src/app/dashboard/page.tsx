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
    <main className="page-shell">
      <div className="eyebrow">後台管理</div>
      <h1 className="page-title">歡迎返嚟</h1>
      <p className="page-subtitle">
        {session.user?.email}（角色：{(session.user as any).role}）
      </p>

      <Link href="/dashboard/illustration" className="btn btn-gold" style={{ marginTop: 20 }}>
        → AI抽單：上載保單計劃書生成建議書
      </Link>

      <h2 style={{ fontSize: 16, marginTop: 40, color: "var(--gold)" }}>保險公司（{insurers.length}）</h2>
      <div className="card card--tight" style={{ marginTop: 12, padding: 0, overflow: "hidden" }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>名稱</th>
              <th>分類</th>
              <th>建立日期</th>
            </tr>
          </thead>
          <tbody>
            {insurers.map((i: InsurerRow) => (
              <tr key={i.id}>
                <td>{i.name}</td>
                <td>{i.category}</td>
                <td className="mono-num">{i.createdAt.toISOString().slice(0, 10)}</td>
              </tr>
            ))}
            {insurers.length === 0 && (
              <tr>
                <td colSpan={3} className="table-empty">未有保險公司資料</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <h2 style={{ fontSize: 16, marginTop: 36, color: "var(--gold)" }}>產品（{products.length}）</h2>
      <div className="card card--tight" style={{ marginTop: 12, padding: 0, overflow: "hidden" }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>保險公司</th>
              <th>產品名稱</th>
              <th>分類</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p: ProductRow) => (
              <tr key={p.id}>
                <td>{p.insurer.name}</td>
                <td>{p.name}</td>
                <td>{p.category}</td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={3} className="table-empty">未有產品資料</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
