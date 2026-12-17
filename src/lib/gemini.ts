import { GoogleGenAI, ThinkingLevel } from "@google/genai";

// AI抽單用嘅Gemini client。冇key嘅話喺呼叫嗰刻先拋error，
// 等開發者清楚知道係.env未填，唔會啟動app就直接死。
export function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "未設定 GEMINI_API_KEY：去 https://aistudio.google.com/apikey 免費攞一條API key，填落.env"
    );
  }
  return new GoogleGenAI({ apiKey });
}

// 用嚟讀PDF/做結構化抽取嘅模型：Gemini穩定版多模態模型，支援PDF文件理解+JSON structured output
const EXTRACTION_MODEL = "gemini-3.8-flash";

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
  premiumPaymentMode: "single" | "annual" | null;
  singlePremiumAmount: number | null;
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
  "insurerName": "保險公司名稱（必須係好短嘅公司全名，千祈唔好係一整段文字）",
  "productName": "產品名稱（必須係好短嘅計劃名稱，千祈唔好係一整段文字）",
  "policyCurrency": "保單貨幣，例如：USD／HKD／RMB",
  "premiumPaymentMode": "\"single\"或\"annual\"。文件入面如果見到「整付保費」「躉繳」「一筆過」「Single Premium」等字眼，
    即係single；如果見到「保費供款年期：X年」「年繳」「Annual Premium」等，即係annual。
    呢個欄位好重要，保費融資嘅客戶大部分都係single（一筆過俾一大筆保費），千祈唔好估錯。",
  "singlePremiumAmount": 數字或null（premiumPaymentMode=\"single\"先至填，即係一筆過繳付嘅保費總額，
    通常稱為「投保時整付保費」「躉繳保費」）,
  "annualPremium": 數字或null（premiumPaymentMode=\"annual\"先至填，即係每年要繳嘅保費金額）,
  "premiumTermYears": 數字或null（premiumPaymentMode=\"annual\"先至填，即係供款年期有幾多年；
    如果文件寫「整付保費」／「躉繳」就填null，唔好填1）,
  "faceAmount": 數字（投保時身故賠償額／保額，通常稱為「投保時基本金額」或「投保時保額」）,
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

【insurerName／productName 格式要求 —— 非常重要，請務必遵守】
呢兩個欄位只可以係保險公司／產品嘅簡短名稱本身，唔可以係句子、唔可以係一整段文字、
唔可以係免責聲明或者頁首頁尾嘅版權字句。正確例子：
  - insurerName: "友邦保險（國際）有限公司"
  - productName: "「財富傳承」終身壽險計劃"
呢兩個名通常得幾個字到十幾個字長，連埋括號都好少超過30個中文字／60個英文字符。
如果你喺文件入面搵到嘅係一整段文字、免責聲明或者頁首頁尾嘅版權字句，果條唔係保險公司
名稱或者產品名稱，請搵返文件封面／保單資料頁入面嗰個簡短嘅公司全名／計劃名稱。
如果你打算填入去呢兩個欄位嘅文字長過上述長度限制，你幾乎肯定係搵錯咗地方，請返去文件
入面再搵清楚嗰個簡短名稱；如果真係搵唔到乾淨嘅簡短名稱，就填null，並喺extractionNotes
講明搵唔到。

重要原則：
1. 好多保單計劃書入面會有兩種年度數據表：(a)「摘要」表——通常只列第1,2,3,4,5,10,15,20,25,30年等
   跳躍式嘅年度；(b)「詳細說明」表——通常喺文件後段，列晒由第1年到第X年（或者到65/100歲）每一個
   連續年度。請務必優先揀「詳細說明」嗰份連續逐年嘅表格嚟抽取yearlyData，唔好淨係用摘要表，
   因為融資利息計算需要連續每一年嘅數字，跳躍式年度會令計算錯誤。如果真係搵唔到逐年詳細表，
   先至用摘要表，並喺extractionNotes講明「只搵到摘要表，年度唔連續」。
2. 【唔同保險公司叫法好唔同，請睇意思、唔好死執字眼】呢份prompt用緊嘅係一套統一嘅概念名稱，
   但唔同保險公司喺自己份文件入面會用好唔同嘅字眼去講同一樣嘢，你要識得對應返，唔可以淨係
   搵某一個特定字眼搵唔到就當冇資料：
   - guaranteedCashValue（保證現金價值）嘅常見叫法仲有：「保證退保價值」「退保發還—保證」
     「保證金額(A)」「現金價值（保證）」「Guaranteed Cash Value」「Guaranteed Surrender Value」
   - nonGuaranteedCashValue（非保證現金價值）嘅常見叫法仲有：「非保證金額」「終期紅利」
     「非保證紅利」「紅利金額(B)」「Non-Guaranteed Cash Value」「Terminal Bonus」「Reversionary Bonus」
   - totalCashValue（總現金價值／總退保價值）嘅常見叫法仲有：「總額」「總額(A)+(B)」「總現金總值」
     「總退保發還」「退保價值」（如果文件淨係得一個冇分拆保證/非保證嘅「退保價值」欄，通常呢個
     就係totalCashValue）「Total Cash Value」「Total Surrender Value」
   - deathBenefit（身故賠償）嘅常見叫法仲有：「身故保障額」「保證身故賠償」「身故賠償總額」
     「Death Benefit」「Sum Assured on Death」
   退保發還金額嗰張表通常分三欄：保證金額／非保證金額（終期紅利）／總額——分別對應
   guaranteedCashValue／nonGuaranteedCashValue／totalCashValue三個欄位，三者關係通常係
   guaranteedCashValue + nonGuaranteedCashValue = totalCashValue，請盡量三個都填，唔好淨係填總額；
   但如果文件本身就只得一個冇拆開保證/非保證嘅「退保價值」數字，就將佢填入totalCashValue，
   guaranteedCashValue／nonGuaranteedCashValue填null，唔好亂咁假設拆分。
3. 【只要「現時假設」／「基本」情景，唔好攞悲觀或樂觀嗰set數字】好多文件除咗主要嘅數字表之外，
   仲會有額外嘅情景對比（通常喺文件後段或者獨立章節），標題可能係「悲觀情景」「樂觀情景」
   「保守情景」「進取情景」「低息/高息情景」「Pessimistic／Optimistic Scenario」「Best／Worst Case」
   「Alternative Scenario」等。呢次抽取淨係用文件入面預設、主要、冇特別標示做情景嘅嗰一套
   數字（通常就係文件開頭嗰份主要摘要表／詳細表嘅數字，唔使特登去搵呢啲額外情景表），
   如果唔肯定邊張係主要表、邊張係情景對比表，優先揀「冇被標題講明係情景/scenario」嗰張。
4. 【保費 vs 保額／身故賠償 —— 好容易混淆，請格外小心】singlePremiumAmount（一筆過保費）同faceAmount
   （投保額／身故賠償額）係完全唔同嘅兩件事，唔可以混淆：
   - 一筆過保費通常喺文件封面／保單資料摘要頁，以一個「獨立、只出現一次」嘅數字顯示，標題通常係
     「投保時整付保費」「躉繳保費」「Single Premium」「Total Premium Paid」。
   - 身故賠償額／保額通常喺逐年數據表入面以「一欄重複出現喺每一行、數值通常保持不變或者好少變動」
     嘅形式出現，標題通常係「投保時基本金額」「保障額」「身故賠償」「Face Amount」「Sum Insured」「Death Benefit」。
   - 如果你見到一個數字喺逐年表入面每一行都重複出現（例如由第1年到第30年都係同一個數值），
     呢個幾乎肯定係身故賠償額／保額，應該填去yearlyData入面each row嘅deathBenefit，
     或者（如果成份文件淨係得呢一個固定金額、冇另外獨立嘅保費數字）填去faceAmount，
     千祈唔好將呢個重複出現嘅表格內數字當做singlePremiumAmount！
   - 一筆過保費請務必去文件封面／保單資料頁搵嗰個「只出現一次」嘅獨立數字，如果搵唔到清晰獨立
     嘅保費數字，寧願將singlePremiumAmount填null並喺extractionNotes講明「搵唔到獨立嘅保費數字，
     懷疑逐年表入面嗰個重複數字係保額而唔係保費」，都好過亂咁將保額數字當保費填錯。
5. 【yearlyData只需要抽呢18個保單年度，唔使逐行抽晒成份文件】下游系統只會用到第
   1、2、3、4、5、6、7、8、9、10、15、20、25、30、35、40、45、50年呢18個「錨點年度」嘅數字
   （首10年要逐年齊全，由第11年開始先至隔幾年一個錨點），文件入面如果有一個涵蓋哂第1年
   到第50年（甚至附加按「投保時年齡」ANB/Attained Age標示嘅額外行）嘅超長詳細表，你唔需要、
   亦都唔應該逐行抄晒成份表──淨係搵返呢18個年度對應嗰幾行，填落yearlyData就夠。文件通常
   喺前幾頁會有一個「摘要表」，但要注意好多保單嘅摘要表其實淨係得第1,2,3,4,5,10,15,20,25,30年
   呢啲跳躍年度，冇列齊第6-9年；如果摘要表冇列到第6-9年，請務必去「詳細說明」嗰張逐年連續
   嘅表入面搵返第6、7、8、9年嘅數字，唔可以因為摘要表冇就當冇資料、留空咗首10年入面任何一年。
   千祈唔好因為想「盡量齊全」而將詳細表成50行都抄一次——咁樣做只會令你答得慢好多（容易撞到
   API時間上限）、亦都唔會提高準確度，因為多餘嘅年度下游根本用唔著、會被直接丟棄。但係呢18個
   年度入面，見到幾多就要盡量填幾多（尤其首10年，一年都唔可以漏），唔可以隨便淨係填一兩個就當交咗差。
6. yearlyData入面嘅"year"必須係真正嘅JSON number（例如1、10、30），唔可以係字串（唔可以係"1"、"10"），
   其他數字欄位（guaranteedCashValue／nonGuaranteedCashValue／totalCashValue／deathBenefit／
   singlePremiumAmount／annualPremium／faceAmount）都必須係真正number，唔可以加引號變成字串。
7. 淨係回答JSON本身，第一個字符必須係"{"，最後一個字符必須係"}"。`;

export async function extractIllustrationFromPdf(params: {
  pdfBase64: string;
  fileName: string;
}): Promise<IllustrationExtraction> {
  const client = getGeminiClient();

  // Gemini（尤其新modelgemini-3.8-flash）有時會短暫回傳503 UNAVAILABLE
  // （"model is currently experiencing high demand"）或者429 RESOURCE_EXHAUSTED，
  // 呢啲都係暫時性問題，官方錯誤訊息本身都話"usually temporary"，所以加個簡單
  // 重試機制（最多再試2次，短暫backoff），避免一次偶發嘅伺服器繁忙就即刻降級
  // 去準確度差好多嘅本地關鍵字比對。Vercel function maxDuration=60秒，所以
  // backoff時間要控制住，唔可以重試到撞成個function timeout。
  function isRetryableError(err: unknown): boolean {
    const msg = err instanceof Error ? err.message : String(err);
    return /"code":\s*503|UNAVAILABLE|"code":\s*429|RESOURCE_EXHAUSTED|high demand/i.test(msg);
  }
  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  let response: Awaited<ReturnType<typeof client.models.generateContent>> | null = null;
  let lastErr: unknown = null;
  const backoffsMs = [1200, 2500];
  for (let attempt = 0; attempt <= backoffsMs.length; attempt++) {
    try {
      response = await client.models.generateContent({
        model: EXTRACTION_MODEL,
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType: "application/pdf",
                  data: params.pdfBase64
                }
              },
              {
                text: `呢份文件叫「${params.fileName}」。請根據上面嘅system instruction抽取資料，只回答JSON。`
              }
            ]
          }
        ],
        config: {
          systemInstruction: EXTRACTION_SYSTEM_PROMPT,
          responseMimeType: "application/json",
          maxOutputTokens: 8000,
          // gemini-3.8-flash 預設thinking level係"medium"，對於呢種「睇文件抽結構化資料」
          // 嘅工作嚟講係殺雞用牛刀——會令單次call由幾秒拖到45秒甚至更耐，容易撞到前端/
          // Vercel function timeout，令使用者誤以為「AI連唔到」而降級用返本地關鍵字比對。
          // 呢個task唔需要多步推理，調低去"low"大幅減少thinking token、加快回應，
          // 如果將來發現抽取準確度跌咗，可以先試"minimal"定返"low"再衡量。
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
        }
      });
      lastErr = null;
      break; // 成功，跳出重試loop
    } catch (err) {
      lastErr = err;
      const isLastAttempt = attempt === backoffsMs.length;
      if (isLastAttempt || !isRetryableError(err)) {
        throw err; // 唔係暫時性錯誤，或者已經試晒，直接拋出去畀上層處理
      }
      await sleep(backoffsMs[attempt]);
      // 繼續下一次attempt
    }
  }
  if (!response) {
    throw lastErr instanceof Error ? lastErr : new Error("AI call失敗，原因不明");
  }

  const rawText = response.text ?? "";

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

  // 防禦性檢查：insurerName／productName 唔應該係一大段文字。
  // 就算prompt已經強調，都要喺code層面做多一重保險，
  // 唔好畀downstream UI直接顯示一段爛數據做標題。實測發現80字嘅門檻太寬鬆，
  // 好多一大段但啱啱好短過80字嘅垃圾內容都捉唔到，所以收緊門檻並加埋
  // 幾個關鍵詞／格式特徵嚟判斷係咪根本唔似一個名稱。
  const MAX_NAME_LENGTH = 40; // 真正嘅公司／產品名通常十零廿字，收緊呢個上限
  const GARBAGE_PATTERNS = [
    /免責聲明/, /版權所有/, /僅供參考/, /請參閱/, /保留一切權利/,
    /條款及細則/, /注意事項/, /以上資料/,
    /disclaimer/i, /all rights reserved/i, /terms and conditions/i,
    /[。；]/, // 名稱入面唔會有句號／分號，呢啲標點代表係完整句子
    /\d{3,}/, // 連續3個或以上數字（例如抽埋咗一舊金額/年份/保單編號落名稱入面）
  ];
  const notes: string[] = [];
  (["insurerName", "productName"] as const).forEach((field) => {
    const value = parsed[field];
    if (typeof value === "string") {
      const looksLikeGarbage =
        value.length > MAX_NAME_LENGTH ||
        /[\r\n]/.test(value) ||
        GARBAGE_PATTERNS.some((re) => re.test(value));
      if (looksLikeGarbage) {
        parsed[field] = null;
        notes.push(
          `${field === "insurerName" ? "保險公司" : "產品"}名稱欄位疑似抽取錯誤（內容唔似名稱），請人手核對並填寫`
        );
      }
    }
  });
  if (notes.length > 0) {
    parsed.extractionNotes = parsed.extractionNotes
      ? `${parsed.extractionNotes}；${notes.join("；")}`
      : notes.join("；");
  }

  return parsed;
}
