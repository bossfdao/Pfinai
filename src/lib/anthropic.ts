import Anthropic from "@anthropic-ai/sdk";

// AI抽單用嘅Claude client。冇key嘅話喺呼叫嗰刻先拋error，
// 等開發者清楚知道係.env未填，唔會啟動app就直接死。
export function getAnthropicClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "未設定 ANTHROPIC_API_KEY：去 https://console.anthropic.com 開戶、入Billing、攞一條API key，填落.env"
    );
  }
  return new Anthropic({ apiKey });
}

// AI建議書需要嘅逐年數據結構
export type IllustrationYearRow = {
  year: number;
  age: number | null;
  guaranteedCashValue: number | null;
  nonGuaranteedCashValue: number | null;
  totalCashValue: number | null;
  deathBenefit: number | null;
};

export type IllustrationExtraction = {
  insurerName: string | null;
  productName: string | null;
  policyCurrency: string | null;
  annualPremium: number | null;
  premiumTermYears: number | null;
  faceAmount: number | null;
  yearlyData: IllustrationYearRow[];
  confidence: "high" | "medium" | "low";
  extractionNotes: string | null;
};

const EXTRACTION_SYSTEM_PROMPT = `你係一個專門閱讀香港保險公司「保單利益說明書／計劃書illustration」PDF嘅助手。
你嘅任務係從PDF入面抽取關鍵保單資料，輸出返「純JSON」，唔好加任何解釋文字、唔好加markdown code fence。

輸出格式必須完全符合以下JSON schema（唔識/搵唔到嘅欄位用null，數字欄位唔好含貨幣符號或逗號）：
{
  "insurerName": "保險公司名稱，例如：友邦保險／保誠／宏利 等",
  "productName": "產品名稱",
  "policyCurrency": "保單貨幣，例如：USD／HKD／RMB",
  "annualPremium": 數字（年繳保費金額，唔好帶貨幣符號）,
  "premiumTermYears": 數字（供款年期，例如5代表5年供款期）,
  "faceAmount": 數字（投保時身故賠償額／保額）,
  "yearlyData": [
    {
      "year": 數字（保單年度，第1年=1）,
      "age": 數字或null（受保人當時年齡）,
      "guaranteedCashValue": 數字或null（保證現金價值）,
      "nonGuaranteedCashValue": 數字或null（非保證現金價值／red-figure部分，如果文件分開列保證+非保證總和而非分拆，將呢個欄位設做null，將總和放落totalCashValue）,
      "totalCashValue": 數字或null（保證+非保證嘅總現金價值，如果文件冇分拆就用呢個欄位）,
      "deathBenefit": 數字或null（該年度身故賠償額，如有列明）
    }
  ],
  "confidence": "high"／"medium"／"low"（你對呢次抽取準確度嘅信心）,
  "extractionNotes": "簡短備註，例如邊幾頁有核心數據表、有冇睇唔清楚嘅地方，方便業務員人手核對"
}

重要原則：
1. yearlyData盡量抽取文件入面列出嘅每一個保單年度（通常第1年到第20年，或者到65/100歲），唔好自己砌造／估計冇列出嘅年度數字。
2. 如果同一份文件有「保證」同「保證+非保證」兩套現金價值表，兩個都抽取（分別落guaranteedCashValue / totalCashValue）。
3. 淨係回答JSON本身，第一個字符必須係"{"，最後一個字符必須係"}"。`;

export async function extractIllustrationFromPdf(params: {
  pdfBase64: string;
  fileName: string;
}): Promise<IllustrationExtraction> {
  const client = getAnthropicClient();

  const response = await client.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 8000,
    system: EXTRACTION_SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "document",
            source: {
              type: "base64",
              media_type: "application/pdf",
              data: params.pdfBase64
            }
          },
          {
            type: "text",
            text: `呢份文件叫「${params.fileName}」。請根據上面嘅system instruction抽取資料，只回答JSON。`
          }
        ]
      }
    ]
  });

  const textBlock = response.content.find((b) => b.type === "text");
  const rawText = textBlock && "text" in textBlock ? textBlock.text : "";

  const jsonStart = rawText.indexOf("{");
  const jsonEnd = rawText.lastIndexOf("}");
  if (jsonStart === -1 || jsonEnd === -1) {
    throw new Error("AI回應入面搵唔到JSON，可能份PDF太複雜或者掃描質素差，建議人手輸入或者換一份清晰啲嘅PDF試下");
  }

  const jsonStr = rawText.slice(jsonStart, jsonEnd + 1);
  let parsed: IllustrationExtraction;
  try {
    parsed = JSON.parse(jsonStr);
  } catch (e) {
    throw new Error("AI回應嘅JSON格式有問題，解析失敗，建議重試一次或者人手輸入");
  }

  if (!Array.isArray(parsed.yearlyData)) parsed.yearlyData = [];
  return parsed;
}
