import { NextRequest, NextResponse } from "next/server";
import { extractIllustrationFromPdf } from "@/lib/gemini";

export const runtime = "nodejs";
// 之前見過一份1.04MB、幾十頁嘅真實保單計劃書，單次Gemini call都未必夠60秒做完，
// 加上而家有retry機制（最多再試2次），萬一撞到60秒嘅maxDuration，Vercel會直接
// 斬斷個function，前端fetch()會收到connection reset，顯示做「網絡連線失敗」——
// 睇落好似真係網絡問題，但其實係自己個function被時間限制lun斬咗。查過現時Vercel
// Hobby plan嘅function duration上限其實係300秒（唔係坊間舊講法嘅10秒），所以提高
// 去170秒，留返足夠buffer畀大份文件＋retry，仍然遠低於300秒嘅硬上限。
export const maxDuration = 170;

// 呢個係公開（未登入）嘅示範／pitch-demo用API——畀 public/pfinai-platform.html 嗰份靜態
// pitch-deck artifact嘅「方式二：導入保險建議書」upload嗰步call，唔需要login。
// 因為冇登入閘，而且每次call都真係使費Gemini API credit，所以加幾層基本防濫用：
// 1) 檔案大小上限
// 2) 檢查base64解碼後頭幾個byte係咪 %PDF（唔係PDF就唔好使費AI call）
// 3) 簡單嘅per-IP in-memory rate limit

const MAX_SIZE_BYTES = 8 * 1024 * 1024; // 8MB
const RATE_LIMIT_MAX = 10; // 每個IP每小時最多10次
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

// 注意：呢個Map存喺單一個serverless function instance嘅記憶體入面——
// 每次cold start／重新部署都會reset，亦都唔會喺多個instance之間同步，
// 所以呢個rate limit只係第一道防線，唔係真正防刷嘅保障。
// 如果日後流量大咗，應該換做Upstash Redis或者類似嘅共享儲存先至夠穩陣。
const rateLimitMap = new Map<string, { count: number; windowStart: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateLimitMap.set(ip, { count: 1, windowStart: now });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX;
}

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "請求過於頻繁，請稍後再試（每個來源每小時上限10次）。" },
      { status: 429 }
    );
  }

  let body: { pdfBase64?: string; fileName?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "請求格式錯誤，請以JSON傳送 { pdfBase64, fileName }。" },
      { status: 400 }
    );
  }

  const rawBase64 = body?.pdfBase64;
  const fileName = body?.fileName || "illustration.pdf";

  if (!rawBase64 || typeof rawBase64 !== "string") {
    return NextResponse.json({ error: "未提供PDF內容（pdfBase64）。" }, { status: 400 });
  }

  // 容許前端連埋 data:application/pdf;base64, 呢個prefix一齊傳，呢度順手剝走
  const cleanBase64 = rawBase64.includes(",") ? rawBase64.split(",").pop()! : rawBase64;

  // 檔案大小檢查（base64比原始binary大約大1/3，用呢個近似上限就夠）
  const approxBytes = (cleanBase64.length * 3) / 4;
  if (approxBytes > MAX_SIZE_BYTES) {
    return NextResponse.json(
      { error: "檔案太大（上限約8MB），請上載較細的PDF，或返回上一步改用「手動輸入」。" },
      { status: 400 }
    );
  }

  let buffer: Buffer;
  try {
    buffer = Buffer.from(cleanBase64, "base64");
  } catch {
    return NextResponse.json({ error: "PDF內容解碼失敗，請重新上載。" }, { status: 400 });
  }

  // 檢查檔頭係咪 %PDF，確保真係PDF先至使費AI call
  const header = buffer.subarray(0, 5).toString("utf-8");
  if (!header.startsWith("%PDF")) {
    return NextResponse.json(
      { error: "上載嘅檔案唔似係有效嘅PDF（檔頭不符），請確認檔案格式。" },
      { status: 400 }
    );
  }

  try {
    const extraction = await extractIllustrationFromPdf({ pdfBase64: cleanBase64, fileName });
    return NextResponse.json({ extraction });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "AI抽取失敗，請重試或改用人手輸入。" },
      { status: 500 }
    );
  }
}
