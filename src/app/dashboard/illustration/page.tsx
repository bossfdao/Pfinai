import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type CaseRow = {
  id: string;
  clientLabel: string | null;
  insurerName: string | null;
  productName: string | null;
  policyCurrency: string | null;
  premiumPaymentMode: string | null;
  singlePremiumAmount: number | null;
  annualPremium: number | null;
  status: string;
  createdAt: Date;
};

const STATUS_LABEL: Record<string, string> = {
  extracted: "待核對",
  reviewed: "已核對",
  applied: "已套用"
};

export default async function IllustrationListPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const organizationId = (session.user as any).organizationId as string;
  const cases = await prisma.illustrationCase.findMany({
    where: { organizationId },
    orderBy: { createdAt: "desc" }
  });

  return (
    <main className="page-shell">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
        <div>
          <div className="eyebrow">AI抽單</div>
          <h1 className="page-title">保單Case</h1>
        </div>
        <Link href="/dashboard/illustration/new" className="btn btn-gold btn-sm">
          + 上載新保單計劃書
        </Link>
      </div>
      <p className="page-subtitle">
        上載保險公司嘅計劃書(illustration) PDF，AI會自動抽取保證現金價值、保費等數字，
        你只需核對就可以產生AI建議書。所有輸出均供參考，實際條款以保險公司及銀行最終確認為準。
      </p>

      <div className="card card--tight" style={{ marginTop: 28, padding: 0, overflow: "hidden" }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>客戶代號</th>
              <th>保險公司／產品</th>
              <th>貨幣</th>
              <th>保費</th>
              <th>狀態</th>
              <th>上載日期</th>
            </tr>
          </thead>
          <tbody>
            {cases.map((c: CaseRow) => (
              <tr key={c.id}>
                <td>
                  <Link href={`/dashboard/illustration/${c.id}`} className="gold-text" style={{ textDecoration: "none", fontWeight: 600 }}>
                    {c.clientLabel || "（未命名）"}
                  </Link>
                </td>
                <td>
                  {c.insurerName || "—"} {c.productName ? `／${c.productName}` : ""}
                </td>
                <td>{c.policyCurrency || "—"}</td>
                <td className="mono-num">
                  {c.premiumPaymentMode === "annual"
                    ? c.annualPremium
                      ? `${c.annualPremium.toLocaleString()}／年`
                      : "—"
                    : c.singlePremiumAmount
                    ? `${c.singlePremiumAmount.toLocaleString()}（躉繳）`
                    : "—"}
                </td>
                <td>
                  <span className="badge">{STATUS_LABEL[c.status] || c.status}</span>
                </td>
                <td className="mono-num">{c.createdAt.toISOString().slice(0, 10)}</td>
              </tr>
            ))}
            {cases.length === 0 && (
              <tr>
                <td colSpan={6} className="table-empty">
                  未有上載任何保單計劃書，撳右上角開始第一單
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
