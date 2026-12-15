// 保費融資效益試算邏輯（簡化版，對應claude.ai demo個「AI建議書」入面嘅pfEffCompute概念）
// 重要：呢個淨係「單利、每年繳息」嘅簡化模型，用嚟做demo／初步示意，
// 絕對唔可以當成實際銀行報價——實際條款、複利計算方式、年金/一筆過還息安排，
// 一律以銀行同保險公司最終確認為準。

export type IllustrationYearRow = {
  year: number;
  age: number | null;
  guaranteedCashValue: number | null;
  nonGuaranteedCashValue: number | null;
  totalCashValue: number | null;
  deathBenefit: number | null;
};

export type PfFinancingAssumptions = {
  annualPremium: number;
  premiumTermYears: number;
  financingRatio: number; // 0~1，例如0.8
  referenceRate: number; // 例如0.055
};

export type PfYearEffect = {
  year: number;
  age: number | null;
  cashValueGuaranteed: number | null;
  cashValueNonGuaranteed: number | null;
  cumulativePremiumPaid: number;
  loanBalance: number;
  cumulativeInterestPaid: number;
  netPositionGuaranteed: number | null; // 保證現金價值 - 貸款餘額 - 累積已付利息
  netPositionNonGuaranteed: number | null; // (保證+非保證)現金價值 - 貸款餘額 - 累積已付利息
  cashOutlayWithoutFinancing: number; // 冇融資情況下，業務員/客戶自己出晒嘅現金
  cashOutlayWithFinancing: number; // 融資情況下，客戶首年只需出嘅自付部分 + 每年利息
};

/**
 * 假設：客戶每年供款 annualPremium，供款期 premiumTermYears 年；
 * 由第1年開始就將 financingRatio 嘅部分用銀行貸款支付（利息照年繳，唔複利），
 * 貸款餘額喺供款期內逐年累積（因為每年都再融資嗰年新保費嘅financingRatio部分）。
 * 呢個係保費融資其中一種常見簡化結構之一，實際銀行產品可以係
 * 「只融資首年」、「分期還息還本」等唔同結構，日後要同真實銀行term sheet對齊。
 */
export function computePfEffect(
  yearlyData: IllustrationYearRow[],
  assumptions: PfFinancingAssumptions
): PfYearEffect[] {
  const { annualPremium, premiumTermYears, financingRatio, referenceRate } = assumptions;

  let loanBalance = 0;
  let cumulativeInterestPaid = 0;
  let cumulativePremiumPaid = 0;

  return yearlyData
    .sort((a, b) => a.year - b.year)
    .map((row) => {
      const isStillPaying = row.year <= premiumTermYears;
      if (isStillPaying) {
        const financedThisYear = annualPremium * financingRatio;
        loanBalance += financedThisYear;
        cumulativePremiumPaid += annualPremium;
      }
      const interestThisYear = loanBalance * referenceRate;
      cumulativeInterestPaid += interestThisYear;

      const cashOutlayWithoutFinancing = isStillPaying ? annualPremium * row.year : cumulativePremiumPaid;
      const selfPaidPortionPerYear = annualPremium * (1 - financingRatio);
      const cashOutlayWithFinancing = isStillPaying
        ? selfPaidPortionPerYear * row.year + cumulativeInterestPaid
        : selfPaidPortionPerYear * premiumTermYears + cumulativeInterestPaid;

      const cvGuaranteed = row.guaranteedCashValue;
      const cvTotal =
        row.totalCashValue ??
        (row.guaranteedCashValue !== null && row.nonGuaranteedCashValue !== null
          ? row.guaranteedCashValue + row.nonGuaranteedCashValue
          : null);

      return {
        year: row.year,
        age: row.age,
        cashValueGuaranteed: cvGuaranteed,
        cashValueNonGuaranteed: cvTotal,
        cumulativePremiumPaid,
        loanBalance,
        cumulativeInterestPaid,
        netPositionGuaranteed: cvGuaranteed !== null ? cvGuaranteed - loanBalance : null,
        netPositionNonGuaranteed: cvTotal !== null ? cvTotal - loanBalance : null,
        cashOutlayWithoutFinancing,
        cashOutlayWithFinancing
      };
    });
}
