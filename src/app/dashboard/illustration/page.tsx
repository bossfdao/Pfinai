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

export default async function IllustrationListPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const organizationId = (session.user as any).organizationId as string;
  const cases = await prisma.illustrationCase.findMany({
    where: { organizationId },
    orderBy: { createdAt: "desc" }
  });

  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: "48px 24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 24 }}>AI抽單 — 保單Case</h1>
        <Link
          href="/dashboard/illustration/new"
          style={{
            background: "#C9A869",
            color: "#0B1510",
            padding: "8px 18px",
            borderRadius: 6,
            fontSize: 14,
            fontWeight: 600,
            textDecoration: "none"
          }}
        >
          + 上載新保單計劃書
        </Link>
      </div>
      <p style={{ color: "#A9BDAF", fontSize: 13, marginTop: 8 }}>
        上載保險公司嘅計劃書(illustration) PDF，AI會自動抽取保證現金價值、保費等數字，
        你只需核對就可以產生AI建議書。所有輸出均供參考，實際條款以保險公司及銀行最終確認為準。
      </p>

      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 28 }}>
        <thead>
          <tr style={{ textAlign: "left", color: "#71897A", fontSize: 12 }}>
            <th style={{ padding: 8 }}>客戶代號</th>
            <th>保險公司／產品</th>
            <th>貨幣</th>
            <th>保費</th>
            <th>狀態</th>
            <th>上載日期</th>
          </tr>
        </thead>
        <tbody>
          {cases.map((c: CaseRow) => (
            <tr key={c.id} style={{ borderTop: "1px solid #223" }}>
              <td style={{ padding: 8 }}>
                <Link href={`/dashboard/illustration/${c.id}`} style={{ color: "#F3DFAE" }}>
                  {c.clientLabel || "（未命名）"}
                </Link>
              </td>
              <td>
                {c.insurerName || "—"} {c.productName ? `／${c.productName}` : ""}
              </td>
              <td>{c.policyCurrency || "—"}</td>
              <td>
                {c.premiumPaymentMode === "annual"
                  ? c.annualPremium
                    ? `${c.annualPremium.toLocaleString()}／年`
                    : "—"
                  : c.singlePremiumAmount
                  ? `${c.singlePremiumAmount.toLocaleString()}（躉繳）`
                  : "—"}
              </td>
              <td>
                {c.status === "extracted" && "待核對"}
                {c.status === "reviewed" && "已核對"}
                {c.status === "applied" && "已套用"}
              </td>
              <td>{c.createdAt.toISOString().slice(0, 10)}</td>
            </tr>
          ))}
          {cases.length === 0 && (
            <tr>
              <td colSpan={6} style={{ padding: 16, color: "#71897A", textAlign: "center" }}>
                未有上載任何保單計劃書，撳右上角開始第一單
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </main>
  );
}
