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
  premiumPaymentMode: "single" | "annual";
  singlePremiumAmount: number | null; // premiumPaymentMode="single" 用
  annualPremium: number | null; // premiumPaymentMode="annual" 用
  premiumTermYears: number | null; // premiumPaymentMode="annual" 用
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
 * 兩種繳費模式分開計算，因為貸款結構本質唔同：
 *
 * 1) single（躉繳/整付保費，保費融資最常見情況）：
 *    客戶喺第1年一筆過畀晒保費，貸款喺第1年一次過批出 singlePremiumAmount * financingRatio，
 *    之後貸款本金維持不變（利息照年繳，息口由referenceRate決定），直到客戶選擇還款或者保單終止。
 *    呢個係最典型嘅「一筆錢去馬」結構。
 *
 * 2) annual（年繳）：
 *    客戶每年供款 annualPremium，供款期 premiumTermYears 年；
 *    每年新保費嘅financingRatio部分都再融資，貸款餘額喺供款期內逐年累積。
 *
 * 兩種模式都係「利息每年繳付、本金唔攤還」嘅簡化假設，實際銀行產品可以係
 * 「分期還息還本」、「只融資首X年」等唔同結構，日後要同真實銀行term sheet對齊。
 */
export function computePfEffect(
  yearlyData: IllustrationYearRow[],
  assumptions: PfFinancingAssumptions
): PfYearEffect[] {
  const { premiumPaymentMode, financingRatio, referenceRate } = assumptions;

  let loanBalance = 0;
  let cumulativeInterestPaid = 0;
  let cumulativePremiumPaid = 0;

  if (premiumPaymentMode === "single") {
    const singlePremiumAmount = assumptions.singlePremiumAmount ?? 0;
    const loanAmount = singlePremiumAmount * financingRatio;
    const selfPaidUpfront = singlePremiumAmount * (1 - financingRatio);

    return yearlyData
      .sort((a, b) => a.year - b.year)
      .map((row) => {
        // 貸款由第1年批出後本金維持不變，所以累積利息可以用「年數 × 每年利息」直接算，
        // 唔使逐年累加——咁樣就算yearlyData入面啲年度唔連續（例如文件淨係列第1,5,10,20年
        // 呢種跳躍式摘要表），計出嚟嘅累積利息都仲係準確，唔會因為跳年而計少咗。
        loanBalance = row.year >= 1 ? loanAmount : 0;
        cumulativeInterestPaid = loanBalance * referenceRate * Math.max(row.year, 0);
        cumulativePremiumPaid = singlePremiumAmount;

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
          // 冇融資：客戶第1年就要一筆過畀晒全額保費
          cashOutlayWithoutFinancing: singlePremiumAmount,
          // 有融資：客戶第1年只需自付嗰部分，之後逐年加累積利息
          cashOutlayWithFinancing: selfPaidUpfront + cumulativeInterestPaid
        };
      });
  }

  // premiumPaymentMode === "annual"
  // 貸款餘額喺供款期內逐年變動，所以冇single mode嗰種簡單closed-form公式。
  // 為咗應付yearlyData跳年（例如文件淨係列第1,5,10,20年），呢度用「上一個已知年度」追蹤，
  // 當跳咗n年先至有下一筆數據時，將嗰n年嘅利息同保費都一併計埋，而唔係淨係計算冇跳年嗰一刻。
  const annualPremium = assumptions.annualPremium ?? 0;
  const premiumTermYears = assumptions.premiumTermYears ?? 0;
  let previousYear = 0;

  return yearlyData
    .sort((a, b) => a.year - b.year)
    .map((row) => {
      for (let y = previousYear + 1; y <= row.year; y++) {
        const isStillPayingThisYear = y <= premiumTermYears;
        // 利息用「呢一年開始時」嘅貸款餘額計（即係加入呢年新保費之前），貼近實際銀行做法
        cumulativeInterestPaid += loanBalance * referenceRate;
        if (isStillPayingThisYear) {
          loanBalance += annualPremium * financingRatio;
          cumulativePremiumPaid += annualPremium;
        }
      }
      previousYear = row.year;

      const isStillPaying = row.year <= premiumTermYears;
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
