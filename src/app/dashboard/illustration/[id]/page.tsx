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
    <main className="page-shell page-shell--wide">
      <div className="eyebrow">AI抽單結果</div>
      <h1 className="page-title">{item.clientLabel || "（未命名）"}</h1>
      <p className="page-subtitle" style={{ marginTop: 4 }}>
        {item.insurerName || "未知保險公司"} ／ {item.productName || "未知產品"} ／ 保單貨幣：
        {item.policyCurrency}
      </p>
      {item.extractionNotes && (
        <p className="notice" style={{ color: "var(--gold-soft)", marginTop: 8 }}>AI備註：{item.extractionNotes}</p>
      )}

      <div style={{ display: "flex", gap: 32, marginTop: 20, fontSize: 13, color: "var(--ink-dim)", flexWrap: "wrap" }}>
        {mode === "single" ? (
          <div>躉繳保費總額：<b className="gold-text mono-num">{fmt(item.singlePremiumAmount)}</b>（整付保費）</div>
        ) : (
          <>
            <div>年繳保費：<b className="gold-text mono-num">{fmt(item.annualPremium)}</b></div>
            <div>供款年期：<b className="gold-text mono-num">{item.premiumTermYears ?? "—"} 年</b></div>
          </>
        )}
        <div>投保時保額：<b className="gold-text mono-num">{fmt(item.faceAmount)}</b></div>
      </div>

      <AssumptionsForm
        caseId={item.id}
        financingRatio={item.financingRatio ?? 0.8}
        referenceRate={item.referenceRate ?? 0.055}
        status={item.status}
      />

      <h2 style={{ fontSize: 16, marginTop: 40, color: "var(--gold)" }}>融資後效益試算（逐年）</h2>
      <p className="notice" style={{ marginBottom: 14 }}>
        下表淨值 = 保單現金價值 − 貸款餘額（未扣除已繳利息）。本試算為簡化單利模型，僅供初步參考，
        實際銀行貸款結構（還息方式、複利安排等）請以銀行最終批核條款為準。
      </p>
      <div className="card card--tight" style={{ padding: 0, overflow: "auto" }}>
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ textAlign: "left" }}>保單年度</th>
              <th style={{ textAlign: "right" }}>保證現金價值</th>
              <th style={{ textAlign: "right" }}>保證+非保證</th>
              <th style={{ textAlign: "right" }}>貸款餘額</th>
              <th style={{ textAlign: "right" }}>累積已付利息</th>
              <th style={{ textAlign: "right" }}>淨值（保證）</th>
              <th style={{ textAlign: "right" }}>淨值（非保證）</th>
            </tr>
          </thead>
          <tbody>
            {effect.map((row) => (
              <tr key={row.year}>
                <td style={{ textAlign: "left" }}>
                  第{row.year}年{row.age ? `（${row.age}歲）` : ""}
                </td>
                <td className="mono-num" style={{ textAlign: "right" }}>{fmt(row.cashValueGuaranteed)}</td>
                <td className="mono-num" style={{ textAlign: "right" }}>{fmt(row.cashValueNonGuaranteed)}</td>
                <td className="mono-num" style={{ textAlign: "right" }}>{fmt(row.loanBalance)}</td>
                <td className="mono-num" style={{ textAlign: "right" }}>{fmt(row.cumulativeInterestPaid)}</td>
                <td
                  className="mono-num"
                  style={{ textAlign: "right", color: (row.netPositionGuaranteed ?? 0) >= 0 ? "var(--green)" : "var(--red)" }}
                >
                  {fmt(row.netPositionGuaranteed)}
                </td>
                <td
                  className="mono-num"
                  style={{ textAlign: "right", color: (row.netPositionNonGuaranteed ?? 0) >= 0 ? "var(--green)" : "var(--red)" }}
                >
                  {fmt(row.netPositionNonGuaranteed)}
                </td>
              </tr>
            ))}
            {effect.length === 0 && (
              <tr>
                <td colSpan={7} className="table-empty">
                  未有足夠數據計算（請確認已填年繳保費／供款年期，並且AI成功抽取逐年現金價值）
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="notice notice--divider">
        本平台資料及計算結果僅供參考，實際條款以保險公司及銀行最終確認為準。
      </p>
    </main>
  );
}
