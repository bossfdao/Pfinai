import { NextResponse } from "next/server";

// 公開、免費嘅HKMA（香港金融管理局）Open API，每日公布港元銀行同業拆息（HIBOR）定盤利率。
// 用途：畀PFin AI建議書／產品比較頁顯示「現行參考利率」嗰組數字時，可以標示返係幾時取得嘅真實
// 市場利率，而唔係淨係一個寫死喺HTML入面嘅假設數字。呢個API冇CORS限制喺server-side fetch，
// 亦唔需要API key。詳細文件：https://apidocs.hkma.gov.hk/documentation/market-data-and-statistics/monthly-statistical-bulletin/er-ir/hk-interbank-ir-daily/
const HKMA_URL =
  "https://api.hkma.gov.hk/public/market-data-and-statistics/monthly-statistical-bulletin/er-ir/hk-interbank-ir-daily?segment=hibor.fixing&offset=0&pagesize=1";

export const dynamic = "force-dynamic";

type HkmaRecord = {
  end_of_day: string;
  ir_overnight: number | null;
  ir_1w: number | null;
  ir_1m: number | null;
  ir_3m: number | null;
  ir_6m: number | null;
  ir_9m: number | null;
  ir_12m: number | null;
};

export async function GET() {
  try {
    const res = await fetch(HKMA_URL, {
      // HIBOR 每個工作天只公布一次（約上午11:15），冇需要每次請求都打去source——
      // cache 30分鐘已經足夠，亦可以減輕對HKMA公開API嘅負擔。
      next: { revalidate: 1800 },
    });
    if (!res.ok) throw new Error(`HKMA API ${res.status}`);
    const data = await res.json();
    const record: HkmaRecord | undefined = data?.result?.records?.[0];
    if (!record) throw new Error("HKMA API returned no records");

    return NextResponse.json({
      live: true,
      asOf: record.end_of_day,
      overnight: record.ir_overnight,
      m1: record.ir_1m,
      m3: record.ir_3m,
      m6: record.ir_6m,
      m12: record.ir_12m,
      source: "香港金融管理局（HKMA）Open API",
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    // HKMA API 短暫不可用時嘅備用（唔好畀前台顯示crash或者空白），清楚標示 live:false
    // 等前台可以揀用示範數字並列明「暫時未能取得即時利率」。
    return NextResponse.json(
      {
        live: false,
        error: err instanceof Error ? err.message : "unknown error",
        fetchedAt: new Date().toISOString(),
      },
      { status: 200 }
    );
  }
}
