// 驗證腳本：用真實AIA「財富源源」illustration（USD 4,430,700躉繳）嘅數字，
// 手動砌一份「假設AI抽取結果」，跑過computePfEffect，驗證single premium分支計算啱唔啱。
// 跑法：npx tsx scripts/test-aia-illustration.ts
// 呢個唔係自動化test suite嘅一部分，但保留低做手動regression check——
// 日後改computePfEffect嘅計算邏輯，可以跑一次呢個腳本，睇吓啲數字係咪仍然make sense。
import { computePfEffect, type IllustrationYearRow } from "../src/lib/pfCalc";

const raw: Array<[number, number, number, number, number]> = [
  // year, age, guaranteedCV, nonGuaranteedCV, totalCV (death benefit數字喺呢份illustration同surrender幾乎一樣，暫時唔使入)
  [1, 51, 3588867, 0, 3588867],
  [2, 52, 3588867, 0, 3588867],
  [3, 53, 3588867, 646882, 4235749],
  [4, 54, 3588867, 992477, 4581344],
  [5, 55, 3588867, 1674805, 5263672],
  [10, 60, 3588867, 3664189, 7253056],
  [15, 65, 3588867, 6025752, 9614619],
  [20, 70, 4089536, 8657588, 12747124],
  [25, 75, 4404116, 12459128, 16863244],
  [30, 80, 4718696, 17589879, 22308575]
];

const yearlyData: IllustrationYearRow[] = raw.map(([year, age, g, n, t]) => ({
  year,
  age,
  guaranteedCashValue: g,
  nonGuaranteedCashValue: n,
  totalCashValue: t,
  deathBenefit: null
}));

const effect = computePfEffect(yearlyData, {
  premiumPaymentMode: "single",
  singlePremiumAmount: 4430700,
  annualPremium: null,
  premiumTermYears: null,
  financingRatio: 0.8,
  referenceRate: 0.055
});

console.log("年度 | 年齡 | 保證CV | 保證+非保證CV | 貸款餘額 | 累積已付利息 | 淨值(保證) | 淨值(非保證)");
for (const row of effect) {
  console.log(
    [
      row.year,
      row.age,
      row.cashValueGuaranteed?.toLocaleString(),
      row.cashValueNonGuaranteed?.toLocaleString(),
      row.loanBalance.toLocaleString(),
      Math.round(row.cumulativeInterestPaid).toLocaleString(),
      Math.round(row.netPositionGuaranteed ?? 0).toLocaleString(),
      Math.round(row.netPositionNonGuaranteed ?? 0).toLocaleString()
    ].join(" | ")
  );
}

console.log("\n客戶首年自付（冇融資）:", (4430700).toLocaleString());
console.log("客戶首年自付（融資80%）:", (4430700 * 0.2).toLocaleString(), "+ 之後每年利息", Math.round(4430700 * 0.8 * 0.055).toLocaleString());
