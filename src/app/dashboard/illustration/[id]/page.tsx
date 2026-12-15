import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computePfEffect, type IllustrationYearRow } from "@/lib/pfCalc";
import AssumptionsForm from "./AssumptionsForm";

function fmt(n: number | null | undefined) {
  if (n === null || n === undefined) return "—";
  return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

export default async function IllustrationDetailPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const organizationId = (session.user as any).organizationId as string;
  const item = await prisma.illustrationCase.findFirst({
    where: { id: params.id, organizationId }
  });
  if (!item) notFound();

  const yearlyData = (item.yearlyData as unknown as IllustrationYearRow[]) || [];
  const mode = (item.premiumPaymentMode as "single" | "annual") ?? "single";
  const hasEnoughData =
    mode === "single" ? !!item.singlePremiumAmount : !!(item.annualPremium && item.premiumTermYears);
  const effect = hasEnoughData
    ? computePfEffect(yearlyData, {
        premiumPaymentMode: mode,
        singlePremiumAmount: item.singlePremiumAmount,
        annualPremium: item.annualPremium,
        premiumTermYears: item.premiumTermYears,
        financingRatio: item.financingRatio ?? 0.8,
        referenceRate: item.referenceRate ?? 0.055
      })
    : [];

  return (
    <main style={{ maxWidth: 1080, margin: "0 auto", padding: "48px 24px" }}>
      <h1 style={{ fontSize: 24 }}>
        {item.clientLabel || "（未命名）"} — AI抽單結果
      </h1>
      <p style={{ color: "#A9BDAF", fontSize: 13, marginTop: 4 }}>
        {item.insurerName || "未知保險公司"} ／ {item.productName || "未知產品"} ／ 保單貨幣：
        {item.policyCurrency}
      </p>
      {item.extractionNotes && (
        <p style={{ color: "#8E7A52", fontSize: 12, marginTop: 8 }}>AI備註：{item.extractionNotes}</p>
      )}

      <div style={{ display: "flex", gap: 32, marginTop: 20, fontSize: 13, color: "#A9BDAF", flexWrap: "wrap" }}>
        {mode === "single" ? (
          <div>躉繳保費總額：<b style={{ color: "#F3DFAE" }}>{fmt(item.singlePremiumAmount)}</b>（整付保費）</div>
        ) : (
          <>
            <div>年繳保費：<b style={{ color: "#F3DFAE" }}>{fmt(item.annualPremium)}</b></div>
            <div>供款年期：<b style={{ color: "#F3DFAE" }}>{item.premiumTermYears ?? "—"} 年</b></div>
          </>
        )}
        <div>投保時保額：<b style={{ color: "#F3DFAE" }}>{fmt(item.faceAmount)}</b></div>
      </div>

      <AssumptionsForm
        caseId={item.id}
        financingRatio={item.financingRatio ?? 0.8}
        referenceRate={item.referenceRate ?? 0.055}
        status={item.status}
      />

      <h2 style={{ fontSize: 16, marginTop: 36, color: "#C9A869" }}>融資後效益試算（逐年）</h2>
      <p style={{ color: "#71897A", fontSize: 12, marginBottom: 10 }}>
        下表淨值 = 保單現金價值 − 貸款餘額（未扣除已繳利息）。本試算為簡化單利模型，僅供初步參考，
        實際銀行貸款結構（還息方式、複利安排等）請以銀行最終批核條款為準。
      </p>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ textAlign: "right", color: "#71897A", fontSize: 11 }}>
              <th style={{ padding: 8, textAlign: "left" }}>保單年度</th>
              <th>保證現金價值</th>
              <th>保證+非保證</th>
              <th>貸款餘額</th>
              <th>累積已付利息</th>
              <th>淨值（保證）</th>
              <th>淨值（非保證）</th>
            </tr>
          </thead>
          <tbody>
            {effect.map((row) => (
              <tr key={row.year} style={{ borderTop: "1px solid #223", textAlign: "right" }}>
                <td style={{ padding: 8, textAlign: "left" }}>
                  第{row.year}年{row.age ? `（${row.age}歲）` : ""}
                </td>
                <td>{fmt(row.cashValueGuaranteed)}</td>
                <td>{fmt(row.cashValueNonGuaranteed)}</td>
                <td>{fmt(row.loanBalance)}</td>
                <td>{fmt(row.cumulativeInterestPaid)}</td>
                <td style={{ color: (row.netPositionGuaranteed ?? 0) >= 0 ? "#5BA37E" : "#C25B52" }}>
                  {fmt(row.netPositionGuaranteed)}
                </td>
                <td style={{ color: (row.netPositionNonGuaranteed ?? 0) >= 0 ? "#5BA37E" : "#C25B52" }}>
                  {fmt(row.netPositionNonGuaranteed)}
                </td>
              </tr>
            ))}
            {effect.length === 0 && (
              <tr>
                <td colSpan={7} style={{ padding: 16, color: "#71897A", textAlign: "center" }}>
                  未有足夠數據計算（請確認已填年繳保費／供款年期，並且AI成功抽取逐年現金價值）
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p style={{ color: "#71897A", fontSize: 11, marginTop: 28, borderTop: "1px solid #223", paddingTop: 16 }}>
        本平台資料及計算結果僅供參考，實際條款以保險公司及銀行最終確認為準。
      </p>
    </main>
  );
}
