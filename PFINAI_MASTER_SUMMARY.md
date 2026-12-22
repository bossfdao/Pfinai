# PFin AI 項目總覽（災難復原用完整紀錄）

> **本文件的用途**：萬一 GitHub repo、Vercel 專案、這個 Claude 對話，或任何單一
> 平台的紀錄全部遺失，使用者仍然可以憑這一份文件（最好連同同一資料夾內打包的
> `pfinai-source-backup.zip` 原始碼備份一併保存），在任何其他 AI 平台（ChatGPT、
> Gemini、另一個 Claude 帳戶等）或任何開發者手上，重新理解、延續甚至從零重建整個
> PFin AI 項目，不會因為遺失某一個平台的記憶而需要從頭構思一次。
>
> 寫作日期：2026-12-22。本文件由 Claude（Anthropic）在 Claude Code／claude.ai
> 環境內，直接檢視當時 repo 的真實原始碼後整理而成，所有結構性描述（檔案路徑、
> 行號範圍、函式名稱、資料庫欄位等）均已對照原始碼核實，而非單憑對話記憶重述。
> 行號會隨日後編輯而漂移，使用時應視為「大概位置」，實際要再用文中列出的關鍵字
> 搜尋核實。

---

## 目錄

1. 這是什麼項目、為誰而做
2. 項目的兩個獨立部分（極重要：不要混淆）
3. 技術棧與帳戶清單
4. 部分 A：靜態 Pitch-Deck Demo（`public/pfinai-platform.html`）完整結構
5. 部分 B：背後待啟動的多租戶 SaaS 平台（`src/`）
6. 設計系統（顏色、字體、CSS 慣例）
7. Git／部署工作流程（極重要的紀律）
8. 驗證變更的標準做法（必須遵守，否則容易把整個頁面弄壞）
9. 完整開發歷史（commit 時間線，由舊到新整理重點）
10. 已知問題／技術債
11. 待辦事項（尚未完成、原本項目簡介要求但未做齊的部分）
12. 如果要在另一個 AI 平台「從零開始」重建，應該怎樣做

---

## 1. 這是什麼項目、為誰而做

**PFin AI（保費融資智能平台）**是一套用來向**香港保險經紀公司**做商業合作提案
（pitching）的產品展示工具，核心商業模式是：

> 由 PFin AI 提供技術及培訓，為保險經紀公司建立「高淨值保費融資（Premium
> Financing）部門」，PFin AI 從中抽取分成。

項目持有人（使用者）本身有 25 年銀行／保險／財富管理行業經驗，專長是**保費融資
及大額保單的財富傳承規劃**，目標客戶是香港的保險經紀公司決策層。

第一版的核心目標**不是**立即做出全功能可上線產品，而是把「**界面與視覺呈現做到
極致專業、高端**」——參考私人銀行／家族辦公室級別的質感（深色系、精緻配色、
流暢數據可視化），內部功能可以用模擬數據示範，業務員實際操作流程、AI 自動抽取
保單數據等功能則用逼真的 demo 邏輯模擬，不需要真的連接銀行／保險公司系統。

最核心的單一視覺資產是 **「AI 建議書」（AI Proposal）模板**——這是業務員見客戶時
會直接展示的最終輸出文件樣式，必須做到「清晰版面＋視覺化圖表（取代密密麻麻的
數字表格）＋高端金融機構質感」。

> 項目描述原文（來自 Claude Project「pfinai」的 description，逐字保留）：
>
> 我需要建立一個高端、具視覺吸引力的保費融資（Premium Financing）AI平台展示頁面，
> 用途是向香港的保險經紀公司做商業合作提案(pitching)，說服他們與我深度綁定合作，
> 由我提供技術及培訓，為他們公司建立高淨值保費融資部門，從中抽成。
>
> 這不是要立即全功能上線的產品，首版的核心目標是「界面與視覺呈現做到極致專業、
> 高端」，內部功能可以用模擬數據呈現，不需要連接真實銀行或保險公司系統。
>
> （完整四大功能需求：①首頁/Landing；②業務員操作流程，支援手動輸入／導入保險
> 建議書(illustration)兩種方式，輸出同一份「AI建議書」格式分析；③AI對話框，含
> 快選分類按鈕；④後台資料管理展示介面。）

**內容語言規定（務必遵守）**：所有對外展示的文字（post、頁面文案、建議書內容）
一律用**正常書面中文**，**不要用廣東話口語**，因為目標讀者遍及東南亞整個華人
市場，不只是香港。（但 repo 內部的程式碼註解、commit message、開發過程溝通，
歷來一直習慣用廣東話口語書寫，這是工程內部慣例，不受此規定約束，繼續沿用即可，
不需要刻意改寫。）

---

## 2. 項目的兩個獨立部分（極重要：不要混淆）

這個 repo 裡面其實疊住兩個完全獨立、互不依賴的項目，歷史上曾經有過混淆，
**日後接手的人／AI 必須先搞清楚這一點**：

### 2.A　`public/pfinai-platform.html` —— 目前唯一「活著」、持續在改的部分

- 單一自包含的靜態 HTML 檔案（目前約 **7,900 多行**），內嵌 CSS／JS／字型連結，
  以及完整內嵌的 **Chart.js 4.4.0** 和 **pdf.js** 函式庫原始碼（未壓縮打包，直接
  貼在 `<script>` 標籤內，所以檔案裡有幾條單行長度達 **30 萬～110 萬字元**的
  超長行——見第 8 節「安全搜尋方法」，絕對不要整檔 grep 常見字串）。
- 由 `src/app/route.ts` 原封不動讀出並回傳，作為網站**根目錄 `/`** 的內容
  （`force-dynamic` + `Cache-Control: no-store`，確保每次訪問都拿到最新版，不被
  CDN／瀏覽器快取舊版）。
- 這就是目前客戶會議中直接展示、Vercel 正式網址（`pfinai.vercel.app` 或已綁定的
  自訂 domain）打開看到的東西。
- **本文件第 4 節會詳細拆解它的內部結構。**

### 2.B　`src/`、`prisma/` —— 已搭好骨架但目前沒有在對外使用的多租戶 SaaS 平台

- 這是一個完整的 Next.js 14 App Router 應用，有 NextAuth 登入、Stripe 訂閱收費、
  Prisma + PostgreSQL 多租戶資料庫、Google Gemini AI 保單 PDF 抽取功能、
  `/dashboard`、`/login`、`/setup` 等真實頁面。
- 這部分在 commit `469576f`（"Serve the exact PFin AI pitch-deck artifact at the
  site root"）之後，**根目錄路由被改為優先顯示 2.A 的靜態 demo**，這個多租戶應用
  本身並未被拆走或刪除，只是**暫時退居 `/login`、`/dashboard`、`/setup` 等次要
  路徑，沒有對外推廣使用**。
- **第 5 節會詳細說明。**

### 2.C　`artifact-demo/` 資料夾 —— 一份**已過時、純備份用**的舊版 claude.ai Artifact

- 裡面的 `index.html`（約 6,768 行，比現在的 `public/pfinai-platform.html` 舊
  很多）是手動從 claude.ai 上另一個獨立 Artifact
  （slug `3369a8dc-1031-4274-a6a0-311f48e1574d`，
  連結 `https://claude.ai/artifact/7MDuRNodnT7ywDnCh96QaG`）同步下來的歷史備份，
  **跟目前的開發主線完全脫節**，不會自動同步。
- 使用者已經明確指示：**遇到這個舊 artifact 跟目前 git/Vercel 版本不一致時，
  一律當冇到，繼續在 `public/pfinai-platform.html`（git/preview 分支）上改**，
  不要被這個舊備份誤導成「要去同步那邊」。
- 這個資料夾也有自己的 `vercel.json`，原意是可以單獨部署成一個更簡單的純靜態
  demo（詳見資料夾內 `README.md`），但目前主力並非走這條路。

---

## 3. 技術棧與帳戶清單

| 用途 | 服務／技術 | 備註 |
|---|---|---|
| 程式碼託管 | GitHub，`bossfdao/pfinai`（原名 `bossfdao/Pfinai`，GitHub 已自動轉址） | 兩個分支：`main`（正式）、`preview`（開發／測試，所有日常改動都在這裡） |
| 主機部署 | Vercel，帳戶 `bossfdao`，Hobby（免費）方案 | repo root 直接 import，Next.js 框架自動偵測 |
| 靜態 demo 讀取 | `src/app/route.ts` 讀 `public/pfinai-platform.html` 回傳 | `force-dynamic`，不快取 |
| 資料庫（2.B 用，暫未啟用） | 建議 Supabase 或 Neon 的 Postgres | `DATABASE_URL`（走 PgBouncer pooler）+ `DIRECT_URL`（直連，給 `prisma db push`/migrate 用） |
| 登入（2.B 用） | NextAuth：Email+密碼（已可用）／Google OAuth（骨架已做） | |
| 收費（2.B 用） | Stripe | Checkout + Webhook 更新訂閱狀態 |
| AI 保單抽取 | Google Gemini API（`@google/genai`，型號 `gemini-3.8-flash`） | 原本用 Anthropic Claude API，commit `6c2e792` 已經**改用 Gemini**（因為需要獨立於 Claude/Anthropic 帳戶運作，見 README 的核心理念） |
| 即時市場利率 | 香港金融管理局（HKMA）公開 Open API，免費、免 key | `src/app/api/hibor/route.ts`，30 分鐘快取 |
| 檔案儲存（2.B 用，暫用簡化方案） | 建議 Supabase Storage | `.env.example` 有 bucket 設定但目前 MVP 先用資料庫暫存簡化方式 |

**核心理念（README 原文精神）**：整個項目刻意設計成「Claude 只負責寫代碼，不負責
營運」——所有帳戶（GitHub、Vercel、資料庫、Stripe、Google）都是使用者自己名下，
就算使用者的 Claude／Anthropic 帳戶出任何問題，網站本身、資料庫、收費都不受影響
照常運作。這也是第 10 節會再提到、特意把 AI 供應商從 Anthropic Claude 換成
Google Gemini 的原因之一。

---

## 4. 部分 A：靜態 Pitch-Deck Demo 完整結構

檔案：`public/pfinai-platform.html`（約 7,900+ 行，數字會隨編輯持續增加，
務必用 `wc -l` 重新確認）。

### 4.1　技術骨架

- 單頁應用（SPA），**hash 路由**：根據 `location.hash` 切換顯示哪個
  `<template id="tpl-...">` 的內容，複製進 `<main id="views"></main>`。
- 路由陣列（JS 變數 `views`，約在 3900 行附近，用 `grep -n "var views"` 定位）：
  ```js
  var views = ['home','workflow','proposal','chat','admin','templates',
               'propstyles','proposal5','workbench','compare'];
  ```
- **但導覽列（`<nav class="topnav">`，約在 134-148 行）實際上只有 6 個連結**：
  `#workflow`（顧問輸入）、`#chat`（AI 助手）、`#admin`（後台管理）、
  `#compare`（產品比較）、`#proposal5`（建議書完整版），加上左上角品牌標誌連回
  `#home`。
- 以下 template **程式碼仍在檔案內，但沒有任何可見入口可以到達，屬於刻意保留的
  死代碼**（HTML 註解已明確寫明「暫時隱藏，MVP階段聚焦核心功能，日後可以隨時
  加返」）：`tpl-proposal`（舊版 AI 建議書）、`tpl-templates`（概念範本）、
  `tpl-propstyles`（建議書款式）、`tpl-workbench`（AI 入口工作台）、
  `tpl-stylesix`（甚至連 `views` 陣列都沒有把它包進去，是完全孤立的 template）。
  **日後如果要重新啟用它們，記得先去 134-148 行附近把對應 `<a href="#xxx">`
  的 HTML 註解解封。**

### 4.2　內嵌第三方函式庫（務必小心，見第 8 節）

- **Chart.js 4.4.0**（MIT License，官方完整版原始碼，未壓縮打包直接貼入
  `<script>`，單行超過 37 萬字元）——用於「人壽槓桿／IRR／淨回報」組合走勢圖。
- **pdf.js**（含主程式庫 + worker，單行最長超過 113 萬字元）——用於「方式二：
  導入保險建議書」上傳流程裡在瀏覽器端預覽／解析 PDF。
- 字體：Google Fonts（`Fraunces`、`Noto Serif HK`、`Cormorant SC`、
  `IBM Plex Mono`、`IBM Plex Sans HK`），`<link>` 方式載入（非內嵌）。

### 4.3　六個目前「活著」的畫面逐一說明

1. **`#home`（首頁 / Landing）** —— 品牌主視覺、slogan、核心價值主張，吸引
   經紀公司決策者。
2. **`#workflow`（顧問輸入，模組二）** —— 業務員操作流程，**三步驟精靈
   （wizard）**：
   - 第一步 · 上載保險建議書：上傳 PDF，AI 自動擷取保險公司／產品／保費／逐年
     現金價值／身故賠償數據（demo 邏輯，也有手動輸入欄位 `#mCompany`、
     `#mProduct`、`#mPremium` 等作為備用輸入方式）。
   - 第二步 · 銀行／貸款資料：融資銀行的貸款條款（`#mBankName`、`#mLtv`、
     `#mRate`、`#mRateBasis` 等欄位），用作計算保費融資前後回報對比。
   - 第三步 · 核對並輸出：核對資料後按「輸出 AI 建議書」，統一輸出格式
     （對應跳轉到 `#proposal5` 的 AI 建議書）。
   - 步驟指示點（1/2/3 圓點）可以直接點擊跳轉，不限制只能用 Next/Back。
3. **`#chat`（AI 助手，模組三）** —— 自由文字輸入問答界面，模擬打字動畫
   （`.typing` 三點動畫），下方有 4 個快選分類按鈕：🏦 選公司／📑 選產品／
   💡 保費融資基本概念／❓ 常見問題，輸入框 placeholder 範例：
   「如果利率升到7%會點？」。
4. **`#admin`（後台管理）** —— Tab 式介面，4 個分頁：保險公司分類
   （`#admin-insurer`）、產品分類（`#admin-product`）、真實資料上載
   （`#admin-upload`）、銀行條款（`#admin-bank`，明確標示「這個分頁暫時仍為
   示範數據」）。新增保險公司／新增產品各有彈出式 Modal 表單。
5. **`#compare`（產品比較）** —— 「產品比較 — 版面設計稿」，4 個編號分區：
   ①核心數據對比；②逐項條款與數字對比；③現金價值與回報走勢；④AI 智能比較
   結論（標示「AI 生成 · Beta」）。底部有自己的 `doc-notes` 編號注釋同
   `disclaimer` 免責聲明區塊。
6. **`#proposal5`（建議書完整版）── 整個項目最核心的畫面**，詳見 4.4。

### 4.4　`#proposal5`（AI 建議書）深入拆解 —— 整個項目最重要的部分

`<template id="tpl-proposal5">` 內有 **5 個平行的「風格面板」**
（`.prop-panel`，id 分別是 `#pp-a` 到 `#pp-e`），這是歷史上測試不同視覺風格留下的
產物。**目前只有 `#pp-a` 有 `class="active"`，而且切換面板用的
`.style-tab-rail` 控制項本身被設成 `display:none`**，所以 **`pp-b`／`pp-c`／
`pp-d`／`pp-e` 全部都是不可達的死代碼**（跟 4.1 提到的隱藏 template 同一邏輯，
程式碼保留以備日後重新啟用）。

**`pp-a` 的大致行號範圍**（撰文時約 2733～2943 行，每次編輯後會漂移，務必重新用
`grep -n '<div class="prop-panel' public/pfinai-platform.html` 核實）就是客戶
會實際看到的「AI 建議書」整份文件。它由上至下的區塊（`.doc-section`）：

| 可見編號 | 區塊標題 | 狀態 | 說明 |
|---|---|---|---|
| （無，隱藏） | 現金流對比分析 | `display:none` 整段隱藏 | 連同裡面兩張圖表卡一起被包在 `<div style="display:none;">`，完全不顯示 |
| **1** | **效益分析** | 可見 | 內含「顯示圖表 ▾」可展開摺疊按鈕，展開後顯示**組合走勢圖**（見 4.5） |
| （無，隱藏） | 到期與風險提示 | `display:none` 整段隱藏 | 事件卡片形式：第20年保單期滿／保單價值貸款比率／利率波動召回風險 |
| **2** | **AI 智能推算** | 可見，標示「AI 生成 · Beta」 | 內含文字推算摘要、**方案適合度評分圓環**（見 4.6）、適合人群標籤、產品優勢勾選列表、風險提示（高/中風險等級圖示）、顧問跟進建議 |

> **重要歷史教訓**：上面「可見編號」欄位之所以是 1、2（而不是原本程式碑裡
> 寫死的 2、5），是因為 2026-12-22 這次改動把它們**重新連續編號，跳過兩個
> `display:none` 的隱藏區塊**。這兩個區塊的 `<h2><span class="n">N</span>...`
> 原本寫的是舊編號（1 和 3），**不要被殘留的舊 badge 數字誤導**——真正顯示給
> 用戶看的只有 1、2 兩個編號。日後如果重新啟用隱藏區塊，記得整段重新規劃編號。

底部還有：
- **`.doc-notes`**（頁尾編號注釋列表，`<ol>`，4 條，字體較小淡色）——
  1. 現金流對比分析方法學；2. 效益分析方法學；3. 組合圖例說明；4. AI 智能推算
  說明邏輯。這是跟 `<h2>` 的 `.n` badge **完全獨立的另一套編號系統**
  （用 `<sup class="doc-note-ref">N</sup>` 上標引用），不要混淆。
- **`.disclaimer.severe`** 紅框免責聲明（內容見第 1 節引述，「本文件僅供內部
  培訓使用，嚴格不能向公眾派發及展示」等字句，`main` 分支跟 `preview` 分支都要
  保留這段，不能因為美觀而刪走）。

### 4.5　圖表 1：組合走勢圖 `chartPfMasterCombined`（人壽槓桿／IRR／淨回報）

- Chart.js 折線圖，canvas id `chartPfMasterCombined`，包在可摺疊盒子
  `#pfMasterChartBox`（預設收起，按鈕 `#pfMasterChartToggleBtn` 展開/收起）。
- **渲染函式**：`renderPfMasterChart()`（約在 5860 行附近）。
- **6 條資料線**：人壽槓桿／IRR／淨回報，各自分「融資前」（虛線 `borderDash`）
  跟「融資後」（實線）兩條，即 3 個指標 × 2 個狀態。
- **數值正規化**：由於三個指標單位完全不同（倍數／百分比／金額），用
  `pmcScale`／`irrPos` 等函式把全部線都映射去一個共用的相對 `-130～150` y 軸
  （不是真實單位），靠自訂 Chart.js 外掛才顯示真實數值：
  - **`pmcEndLabelPlugin`**（約 5779-5825 行一帶）：在每條線的終點畫出文字標籤
    顯示真實數值。**2026-12-22 已改成融資前、融資後線尾都有標籤**（原本只標
    實線），融資前用較淡色＋「(前)」字樣區分；並做咗簡單嘅垂直防疊演算法
    （排序後保證相鄰標籤至少隔 `minGap`=15px）。
  - **`pmcCrosshairPlugin`**：hover 時顯示垂直參考線。
  - **`pmcCrossMarkerPlugin`**：標記 IRR 反超（融資後 IRR 超過融資前）的那一年，
    文字提示「IRR反超（此後比例放大）」。
- **圖表標題／Badge**：2026-12-22 加咗 `<span class="n fig-n">1</span>` 數字
  badge 喺標題前（復用 `.n` 的金色系配色，但尺寸縮細成 20×20px 的 `.fig-n`
  class），令呢個圖表同底下第二個圖表睇落好似報告入面嘅「圖1」「圖2」咁有
  清晰編號。
- 圖表上方有互動控制：顯示/隱藏個別指標的 legend chip、融資前/融資後切換、
  利率敏感度 ±3% 快選按鈕列（`#pfMasterRateRow`）。
- 下面仲有「檢視整個試算表 ▾」（`#pfMasterToggleBtn`）可以展開完整逐年數字表。

### 4.6　圖表 2：方案適合度評分圓環 `.ai-infer-score .ring`

- 純 CSS `conic-gradient` 甜甜圈／儀表圓環（唔係 Chart.js），HTML：
  ```html
  <div class="ai-infer-score">
    <div class="ai-score-visual">
      <div class="fig-head"><span class="n fig-n">2</span>方案適合度評分</div>
      <div class="ring" style="--sc:72;"><div class="ring-wrap"><b>72</b><small>/ 100</small></div></div>
      <div class="score-scale" style="--sc:72;"><div class="fill"></div><span class="lab min">0</span><span class="lab max">100</span></div>
    </div>
    <div class="sl">（中高・需匹配風險承受力）</div>
  </div>
  ```
- CSS 核心：`.ring{background:conic-gradient(var(--gold) calc(var(--sc,72)*1%),
  rgba(255,255,255,.08) 0);}`，中心用 `::before` 遮罩做出甜甜圈效果。
- **2026-12-22 新增兩樣嘢**：
  1. `.score-scale`——圓環下面加咗一條 0～100 嘅橫向刻度條（`.fill` 按
     `--sc` 變數填色），兩端標「0」同「100」，等個「72」分有個視覺比例參照。
  2. `.fig-head`——同組合走勢圖呼應嘅 badge「2」+ 標題「方案適合度評分」，
     原本標題文字係擺喺圓環下面，而家搬咗上去做返個清晰嘅圖表標題，下面淨係
     剩低風險等級副標題「（中高・需匹配風險承受力）」。
- 手機版（`max-width` media query，約 2570 行一帶）有專門縮細 `.fig-head`／
  `.fig-n`／隱藏 `.score-scale` 嘅覆寫規則，確保窄螢幕唔會爆版。

### 4.7　CSS 架構慣例（容易踩坑的地方）

- **大量 CSS 規則喺檔案入面出現兩次**：一次喺全域 `<head><style>`（約
  69-250 行），一次喺 `tpl-proposal5` 自己嘅 `<style>` 區塊內（約 2140-2250
  行一帶，為咗 scope／specificity 原因重複定義一次）。**改任何 `.doc-section`、
  `.chart-card`、`.ai-infer-score`、`.fig-n` 等共用 class 嘅樣式，兩個地方都要
  一齊改**（呢份文件 4.5／4.6 提到嘅改動已經做咗 `replace_all` 兩邊都改）。
- 顏色變數全部用 CSS `var(--xxx)`，定義喺 `:root`（第 6 節有完整列表）。
- `.doc-section h2 .n`（章節編號 badge）：26×26px，`border-radius:7px`，金色底
  （`--gold-dim`）金色字（`--gold`），`font-size:12px font-weight:700`。
- `.fig-n`（圖表級別小 badge，2026-12-22 新增）：20×20px，同色系但縮細，
  用嚟標示「圖1」「圖2」咁嘅圖表層級編號，刻意同 section 級別嘅 `.n` 區分開
  （兩套編號系統並存，唔好將圖表編號同章節編號搞埋一齊）。

---

## 5. 部分 B：背後的多租戶 SaaS 平台（`src/`、`prisma/`）

這部分**目前沒有對外使用**，但程式碼是完整、可運作的骨架，日後要做「真正帶
登入／資料庫／收費的正式產品」時應該接手這裡繼續擴充，而不是從零開始。

### 5.1　資料庫模型（`prisma/schema.prisma`）

多租戶設計，每間經紀公司是一個 `Organization`：

- **`Organization`**：公司名、Stripe customer id、訂閱狀態
  （`TRIALING`/`ACTIVE`/`PAST_DUE`/`CANCELED`）、訂閱方案。
- **`User`**：email＋密碼 hash（可選，OAuth 登入可留空）、角色
  `Role`（`OWNER`/`ADMIN`/`AGENT`）、隸屬 `Organization`。
- **`Account`／`Session`**：NextAuth 官方標準表（OAuth 連結、session）。
- **`Insurer`**：保險公司（名稱、分類：香港持牌／百慕達離岸／銀行系／其他）。
- **`Product`**：產品（隸屬某 `Insurer`，分類：儲蓄分紅／萬用壽險／終身壽險／
  定期壽險／醫療危疾／其他，貨幣）。
- **`UploadRecord`**：檔案上載紀錄（檔名、URL、分類狀態）。
- **`IllustrationCase`**（★全平台最核心的 model）：業務員上載的保單計劃書
  AI 抽取結果——保險公司名／產品名／保單貨幣／繳費模式（`single` 躉繳或
  `annual` 年繳）／躉繳金額或年繳金額+供款年期／保額／融資成數
  （`financingRatio`，預設 0.8）／參考利率（`referenceRate`，預設 0.055）／
  **`yearlyData`**（JSON，逐年 `{year, age, guaranteedCashValue,
  nonGuaranteedCashValue, totalCashValue, deathBenefit}`）／AI 原始抽取 JSON
  （`rawExtraction`，連信心分數同備註，俾業務員核對）／狀態
  （`extracted`→`reviewed`→`applied`）。

### 5.2　保費融資效益試算邏輯（`src/lib/pfCalc.ts`，153 行，核心商業邏輯）

`computePfEffect(yearlyData, assumptions)` —— **簡化版單利模型**，分兩種繳費
結構各自計算（因為貸款結構本質不同）：

- **`single`（躉繳，保費融資最常見情況）**：第1年一次過批出
  `loanAmount = singlePremiumAmount * financingRatio`，之後本金不變，只每年
  計利息（`loanBalance * referenceRate * 年數`，閉式公式，不怕跳年數據）。
- **`annual`（年繳）**：貸款餘額喺供款期內逐年累積，用「上一個已知年度」追蹤
  處理跳年數據（例如文件只列第1,5,10,20年）。
- 兩種模式都輸出：`loanBalance`、`cumulativeInterestPaid`、
  `netPositionGuaranteed`（保證現金價值－貸款餘額）、
  `netPositionNonGuaranteed`、`cashOutlayWithoutFinancing` vs
  `cashOutlayWithFinancing`（有/冇融資嘅自付現金對比）。
- 程式碼註解已明確警告：**呢個淨係示範用嘅簡化模型，唔可以當成實際銀行報價**，
  真實條款、複利方式、還息還本安排一律要同銀行/保險公司最終確認。

### 5.3　AI 保單抽取（`src/lib/gemini.ts`，266 行）

`extractIllustrationFromPdf({pdfBase64, fileName})` —— 把保單 PDF 直接以
`inlineData`（`application/pdf`）傳俾 **Gemini `gemini-3.8-flash`**
（`thinkingLevel: LOW` 加快回應），用一條非常詳細嘅 system prompt
（`EXTRACTION_SYSTEM_PROMPT`）指示 AI：

- 輸出純 JSON（不加解釋文字、不加 markdown code fence）。
- 分清楚 `singlePremiumAmount`（躉繳保費，封面獨立一次性數字）同 `faceAmount`
  （保額/身故賠償，逐年表入面重複出現嘅數字）——呢兩樣好容易俾 AI 搞混。
- 唔同保險公司術語唔同要識得對應（保證現金價值/保證退保價值/Guaranteed Cash
  Value 等同義詞清單）。
- 只揀「主要情景」數字，唔好誤用悲觀/樂觀/情景對比表。
- 淨係需要 18 個「錨點年度」（第1-10年逐年，之後第15,20,25,30,35,40,45,50年
  隔幾年一個），唔使逐行抄成份50年詳細表（避免輸出過長撞 timeout）。
- 有 retry + backoff 機制應付 Gemini 503/429 暫時性錯誤。
- 有防禦性檢查：`insurerName`／`productName` 如果睇落似一整段文字／免責聲明
  （超過40字、含句號、含「免責聲明」等關鍵詞），自動設做 `null` 並加備註，
  避免垃圾內容直接顯示做標題。

### 5.4　API 路由清單（`src/app/api/`）

| 路徑 | 用途 |
|---|---|
| `GET /api/hibor` | 讀取 HKMA 即時 HIBOR 利率，30分鐘快取，失敗時回傳 `live:false` 友善降級 |
| `POST /api/public/extract-illustration` | **公開（免登入）** AI 抽取端點，專畀 `public/pfinai-platform.html` 嘅 demo 用，有 8MB 檔案上限、per-IP rate limit（每小時10次）、PDF 檔頭驗證 |
| `POST /api/setup/first-admin` | 一次性開戶（填 `SETUP_SECRET` 暗碼），建立第一個 `Organization`+`OWNER` 帳戶，資料庫已有公司就拒絕重複執行 |
| `/api/illustration`、`/api/illustration/[id]`、`/api/illustration/extract` | 2.B 平台內（已登入）嘅 `IllustrationCase` CRUD + AI 抽取 |
| `/api/insurers`、`/api/products` | 保險公司／產品 CRUD（已做好 organization 資料隔離） |
| `/api/stripe/checkout`、`/api/stripe/webhook` | Stripe 訂閱建立／webhook 更新狀態 |
| `/api/auth/[...nextauth]` | NextAuth 標準路由 |

### 5.5　前端頁面（`src/app/`）

`/login`、`/setup`（+`SetupForm.tsx`）、`/dashboard`（+`/dashboard/illustration`
列表、`/dashboard/illustration/new`+`UploadForm.tsx`、
`/dashboard/illustration/[id]`+`AssumptionsForm.tsx` 核對/調整融資假設畫面）、
`/app-skeleton`（骨架頁）。呢部分 UI 相對簡陋（未套用 4.6 那套高端設計系統），
日後要啟用呢部分做正式產品時，值得將 `public/pfinai-platform.html` 嘅設計系統
（第 6 節）搬過嚟統一視覺（歷史上 commit `a59302d` 做過又喺 `413f995` revert
咗一次「套用高端私人銀行設計系統去真實 app」嘅嘗試，值得參考但未完成）。

---

## 6. 設計系統（顏色、字體、CSS 慣例）—— 整個項目嘅視覺語言

`:root` CSS 變數（定義喺 `public/pfinai-platform.html` 約 73-80 行）：

```css
:root{
  --bg:#050F0A; --bg-elev:#0D2419; --surface:#112C1E; --surface-2:#153524;
  --border:rgba(255,255,255,.14);
  --gold:#C9A869; --gold-soft:#8E7A52; --gold-bright:#F3DFAE;
  --gold-dim:rgba(201,168,105,.14);
  --ink:#ECE8DD; --ink-dim:#A9BDAF; --ink-faint:#71897A;
  --blue:#5C8DB3; --green:#5BA37E; --amber:#D1A33B; --red:#C25B52;
  --font-display:'Fraunces','Noto Serif HK',Georgia,serif;
  --font-body:'IBM Plex Sans HK','PingFang HK','Microsoft JhengHei',sans-serif;
  --font-num:'IBM Plex Sans HK','PingFang HK','Microsoft JhengHei',sans-serif;
  color-scheme: dark;
}
```

設計理念（原始 CSS 註解）：**「深綠漸變底 + 白／金邊框 + 高貴金色漸變大標題。
私人銀行/家族辦公室質感。展示型 SPA」**。

- 背景：深綠色系（`--bg`/`--bg-elev`），配合頂部一道微妙金色放射狀漸變
  （`radial-gradient` 疊 `linear-gradient`，見 `body{background:...}`）。
- 主色：金色系三層次（`--gold`主色／`--gold-soft`次色／`--gold-bright`高光）。
- 文字：米白色系（`--ink`主文字／`--ink-dim`次文字／`--ink-faint`最淡提示文字）。
- 狀態色：藍（資訊）／綠（正面）／琥珀（警告）／紅（風險/負面）。
- 標題字體用襯線字 `Fraunces`（英文）+ `Noto Serif HK`（中文），內文用無襯線
  `IBM Plex Sans HK`。品牌 wordmark（首頁）額外用 `Cormorant SC` 襯線體。
- 全站 `button` reset：`appearance:none` 統一清走瀏覽器原生按鈕外觀。
- Chart.js 圖表配色：人壽槓桿 `#E8B23D`（金橙）／IRR `#4FA8E8`（藍）／
  淨回報 `#3DD68C`（綠），融資前用虛線、融資後用實線區分狀態（非用顏色區分，
  避免同指標顏色混淆）。

---

## 7. Git／部署工作流程（極重要的紀律，接手者必須嚴格遵守）

1. **兩個分支**：`main`（正式／生產，對外客戶可能看到的網址指向呢度）、
   `preview`（開發／測試，**日常所有改動一律喺呢度做**）。
2. **絕對唔可以自把自為 merge 去 `main`**——只有喺使用者明確講「Publish」
   （或同等明確嘅確認字眼）嗰刻，先至將 `preview` merge 去 `main` 再 push。
   喺嗰之前，不論改幾多次、改幾耐，一律淨係 commit + push 落 `preview`。
3. Commit message 習慣用廣東話口語，簡潔講清楚「改咗咩」，例如：
   `proposal5 pp-a 兩個圖表加入數值標示`、
   `修復HIBOR即時利率重複進入時卡住嘅bug，加逾時保護`。
4. Push 去 origin 時會見到 GitHub 提示 repo 已經由 `bossfdao/Pfinai` 轉址去
   `bossfdao/pfinai`（大小寫變更）——呢個係正常現象，唔使理會，push 照樣成功。
5. Vercel 已經接駁咗 GitHub repo，push 去任何分支（尤其 `preview`）應該會自動
   觸發對應嘅 Preview Deployment；push 去 `main` 先會更新正式網址。

---

## 8. 驗證變更的標準做法（必須遵守，否則容易把整個頁面弄壞）

因為 `public/pfinai-platform.html` 內嵌住成個 Chart.js 同 pdf.js 嘅完整原始碼
（單行長度可以去到 **37萬至113萬字元**），喺呢份檔案上做任何「全檔案搜尋」
都要非常小心：

### 8.1　安全搜尋方法

- **絕對唔好**對住全個檔案做冇範圍限制嘅 `grep`／`awk` 常見短字串搜尋
  （例如 `grep "chart"`、`grep ".ring"`），好大機會會撞入嵌入庫入面，一次過
  印出幾十萬到過百萬字元嘅內容落 context，完全冇用之餘仲會浪費大量 tokens。
- 先用 `awk '{print length($0), NR}' public/pfinai-platform.html | sort -rn
  | head` 搵出邊幾行係超長行（撰文時係第 17、23、47、70 行，但行號會隨編輯
  漂移，重新確認時要重新跑呢條command），之後所有搜尋都要**排除呢幾行**，
  或者**限定喺已知嘅行號範圍內**先搜（例如 `awk 'NR>=2700 && NR<=2950'`）。
- 搵一個 HTML id／class 名稱初時用 `grep -n` 都仲可以（因為通常得返細細個
  match 範圍），但如果見到單一次搜尋印出嚟嘅內容動輒幾十KB甚至幾百KB，就即刻
  停手，改用更精準嘅字串或者加行號範圍再試。

### 8.2　改完 JS 之後點樣驗證冇語法錯誤

```python
import re, subprocess
html = open('public/pfinai-platform.html', encoding='utf-8').read()
scripts = re.findall(r'<script\b(?![^>]*\bsrc=)[^>]*>(.*?)</script>', html, re.S)
# 撰文時固定係 4 個 inline <script> block（Chart.js、pdf.js、pdf.worker 相關、
# 同埋成個 app 自己嘅邏輯），逐個抽出嚟用 node --check 驗證語法
for i, s in enumerate(scripts):
    open(f'/tmp/_blk{i}.js','w',encoding='utf-8').write(s)
    r = subprocess.run(['node','--check',f'/tmp/_blk{i}.js'], capture_output=True, text=True)
    print(i, 'OK' if r.returncode==0 else 'FAIL: '+r.stderr[:1000])
```

### 8.3　視覺驗證：Artifact Emulator 流程

呢個 repo 嘅開發環境（Claude Code／claude.ai 嘅 agent 環境）內建一個
「artifact-emulator」skill，可以起一個真實 headless Chromium 去渲染呢個 HTML
檔案，用 Playwright 連接去做截圖，等 AI 可以喺改完 code 之後「親眼睇到」改動
效果，而唔係淨係睇代碼估。標準流程（每次改完視覺相關代碼都應該做）：

1. 用 `/mnt/skills/examples/artifact-emulator/scripts/bootstrap.py` 起個
   emulator（第一次要幾分鐘下載，之後重用）。
2. 寫一個 Python 腳本：起個 `frame-emulator serve` 子程序 serve
   個 html 檔案 → 用 Playwright `chromium.connect_over_cdp` 連接 →
   搵到 artifact 自己個 content iframe → `artifact.evaluate("location.hash =
   '<view名>'")` 切去想睇嘅畫面 → 用 `document.getElementById(...).click()`
   觸發互動（例如展開圖表） → `window.scrollTo(...)` 捲到想睇嘅位置 →
   `page.screenshot(...)`。
3. 建議設定桌面（1280×1400）同手機（390×844，模擬 iPhone）兩種 viewport 都
   截一次圖，檢查有冇 overflow（`document.documentElement.scrollWidth` 應該
   等於 viewport 闊度，大過就即係有橫向捲動爆版）。
4. 用 Read 工具打開截圖親眼檢查，必要時用 Python PIL 裁切放大某個細節區域
   再睇（例如檢查圖表標籤有冇重疊）。

呢個流程喺呢次對話入面實際用過好多次（例如驗證章節編號、圖表數值標籤防疊、
0-100刻度條嘅渲染效果），**強烈建議接手嘅人／AI 都沿用呢個流程**，唔好淨係
憑代碼推斷視覺效果就當完成。

---

## 9. 完整開發歷史（由舊到新，commit 時間線重點整理）

以下根據 `git log --oneline preview`（由最舊到最新排列）整理，讓接手者快速
理解整個項目係點樣一步步演變出嚟：

**階段一：由零到有，搭建完整多租戶 SaaS 骨架**
`5dc2629` 初始 scaffold（Next.js 多租戶：auth、Stripe、Prisma）
→ `5be20d4` 由 claude.ai 備份返最初嘅 artifact demo
→ `ed7d5a7` 同步最新 artifact HTML + Vercel 靜態部署設定
→ `606326e` **加入 AI 保單抽取功能**（上載 PDF，原本用 **Claude API** 抽取，
計算保費融資效益）
→ `905e828` 修復躉繳（single premium）保單嘅融資模型（最常見嘅真實情況）
→ `aba681d` 加「零終端機設定路徑」：build 自動 `prisma db push` + 一次性
`/setup` 頁面建立第一個管理員帳戶
→ `c976e4f` 加 `DIRECT_URL` 避免 Prisma migration 時 PgBouncer prepared
statement 錯誤
→ `a59302d`→`413f995` 嘗試將高端私人銀行設計系統套用去真實 app，**之後
revert 咗**（未完成嘅方向，日後可以參考）
→ `469576f` **關鍵轉捩點**：網站根目錄改為直接 serve 嗰份靜態 pitch-deck
artifact，真實多租戶 app 退居 `/login`、`/dashboard`、`/setup`
→ `6c2e792` **AI 供應商由 Anthropic Claude 改用 Google Gemini**（獨立於
Claude 帳戶運作嘅核心理念）→ 跟住幾個 commit 都係修 Gemini 整合嘅 bug
（`2b03956`、`f97dcde`、`4773351` 接駁public artifact去真實Gemini抽取API）。

**階段二：AI 抽取準確度持續打磨**（呢段歷史對於理解 `gemini.ts` 嗰份超長
system prompt點樣一步步演變出嚟好有參考價值）
`a90edef` 修復保額/保費混淆、融資本金改用第1年保證現金價值
→ `8d606ea` 調低 thinking level 加快回應
→ `0d0c0fa` 加清楚嘅視覺區分（真AI成功/本地fallback/失敗三種狀態）
→ `505a208` 修復 Gemini 將數字回傳做字串嘅靜默資料流失
→ `587d7f6` 加 retry + backoff 應付暫時性 503/429 錯誤 + 顯示已等待秒數
→ `9bedd92` 改用 `force-dynamic`（之前 `force-static` 害訪客見到舊版）
→ `79eaec4` API maxDuration 由 60秒加到 170秒（大檔案+retry會撞60秒上限）
→ `6476af9`、`95cc1b1` 收窄只需要18個錨點年度、加第6-9年、加跨保司術語對應表
→ `d7ad789` 3個修復：收緊公司/產品名稱垃圾偵測、每次上傳前reset欄位、
成功抽取後及早儲存歷史紀錄
→ `faa8d76` 防止用戶重複觸發（防止雙重收費嘅Gemini call）。

**階段三：圖表／UI 細節持續打磨**（組合走勢圖嘅演進史）
`fd7fe63` 用組合、單軸、以相對位置顯示嘅圖表取代原本雙軸圖
→ `89d80dd` 鎖定y軸 -150%~220% 窗口
→ `a2f4353` 加防疊演算法（14px間距）
→ `1f582f8` 修復初始hidden:true冇respect嘅bug
→ `1523899`→`94d61bb`→`0e69671`→`13cabb1`→`2526f10` 多次調整指數化/定位
演算法（加機會成本再投資、segmented scale等嘗試，部分revert返）
→ `238eb48` 手機版大改（修復KPI grid cascade bug、settings dropdown）
→ `ed77f16` 死亡賠償額改為逐年遞增（保證+累積紅利）而非Day-1固定數字
→ `053ddad` 手機圖表放大
→ `fa84e6e` 修復全部6款風格skin嘅手機版layout
→ `d2a45e9` 修復生產環境「生成圖片/PDF下載」壞咗嘅bug。

**階段四：加「產品比較」版面 + AI智能推算 + 即時利率**
`ebc658d` 新增「產品比較」tab
→ `b001635` AI建議書加「AI智能推算」demo區塊
→ `0248d07` 加即時 HIBOR 利率（接 HKMA 公開API）
→ `60fe165` 修HIBOR重複進入卡住bug + AI文案改書面中文
→ `d46be95`→`f0b90f7`→`c9c76d6`→`f0d0804` 產品比較頁多次重新設計（編號分區、
逐項條款表格緊湊化、優勢方加強標示、改用Apple-to-Apple基礎比較）。

**階段五：簡化、精簡用詞**
`43cd36f`、`d59fabe` 將解釋文字移去頁尾編號注釋（版面更簡潔）
→ `0edb47b` 刪減重複/自我解釋嘅字眼。

**階段六（本次對話完成）：章節編號統一 + 兩個圖表加數值同Badge**
`8408e1e` pp-a 章節編號連貫顯示為1,2（跳過隱藏嘅3）
→ `ffd6f32` 兩個圖表（組合走勢圖、方案適合度圓環）加入數值標示（融資前融資後
都有線尾標籤、圓環加0-100刻度條）
→ `6f1afae` 兩個圖表加返Badge number（`.fig-n`）同標題。

---

## 10. 已知問題／技術債

1. **CSS 規則重複定義兩次**（全域 `<head>` 一次、`tpl-proposal5` 內部 scope
   一次）——改共用樣式容易漏改一邊，見 4.7。
2. **嵌入嘅 Chart.js／pdf.js 未經最小化處理成單一安全行以外嘅形式**——令任何
   全檔案文字搜尋都有風險，見第 8 節。日後如果有時間，可以考慮將呢兩個庫
   抽出成獨立 `.js` 檔案（`<script src="...">`）而唔係內嵌，但要留意原本內嵌
   嘅原因好可能係避免外部CDN網絡限制（見 `pfinai-platform.html` 入面
   `Chart.js 4.4.0 — 內嵌，避免外部CDN網絡限制` 嘅註解）。
3. **per-IP rate limit 用緊 in-memory Map**（`extract-illustration/route.ts`），
   每次 serverless cold start 就 reset，多個 instance 之間都唔會同步，只係
   第一道防線，流量大咗應該換 Upstash Redis 或者類似嘅共享儲存。
4. **檔案儲存暫時用「存喺資料庫」嘅簡化 MVP 方式**（`UploadRecord.fileUrl`），
   未真正接 Supabase Storage/S3。
5. **組合走勢圖嘅y軸正規化邏輯經歷多次來回修改**（見第9節階段三），目前狀態
   係用 `pmcScale`/`irrPos` 等函式做相對位置映射，如果之後再改呢個圖表嘅計算
   邏輯，建議先完整睇一次 `renderPfMasterChart()`（約5860行開始）同埋相關嘅
   `pmcEndLabelPlugin`/`pmcCrosshairPlugin`/`pmcCrossMarkerPlugin`，唔好喺
   冇完整理解現有邏輯之下又再推倒重來。
6. **2.B（多租戶SaaS）部分嘅前端UI未套用2.A嘅高端設計系統**，視覺上同
   pitch-deck demo好唔一致（`a59302d`套用過又喺`413f995`revert咗）。

---

## 11. 待辦事項（原本項目簡介要求但未完全做齊/未驗證嘅部分）

對照返第1節引述嘅完整項目簡介，以下係仍然值得確認／補完嘅地方（部分可能已經
喺之後嘅session做咗但未必喺呢份文件完全反映到，建議接手時先核實現狀）：

- **AI建議書模板套用真實保單illustration數據嘅實際測試**——原文提到「我之後
  會提供一份實際的保險計劃書（illustration）作試行測試，用來驗證這個建議書
  模板套用真實數據後的實際效果」，呢個「用真實illustration試行」嘅步驟需要
  確認有冇做過、結果點。
- **業務員操作流程「方式一：手動輸入」嘅四步驟**（選保險公司/產品 → 輸入
  保額/保費 → 選融資貨幣 → 輸入/選取參考融資利率）同目前`#workflow`實際嘅
  三步驟精靈設計有出入，值得對照返原始需求確認係咪已經蓋晒。
- **多種融資貨幣支援**——原文提到「選擇融資貨幣」，目前`pfCalc.ts`/UI
  似乎預設單一貨幣邏輯，未見明確嘅貨幣切換功能，值得確認。
- **後台資料管理「保險公司產品資料、銀行貸款資料的管理介面示意」**——
  `#admin`已有雛型，但`#admin-bank`分頁明確標示仍為示範數據，未做到真正
  「資料更新日期」標籤及時效提示機制（原文明確要求呢點）。

---

## 12. 如果要喺另一個 AI 平台「從零開始」重建，應該點做

假設使用者真係乜都冇咗（冇GitHub、冇Vercel access、冇呢個對話），但保存低
咗呢份文件 + 同資料夾嘅 `pfinai-source-backup.zip`：

1. 解壓 `pfinai-source-backup.zip`，裡面係成個 repo 嘅完整快照（已排除
   `.git`、`node_modules`、`.next` 呢啲可以重新生成嘅嘢）。
2. 喺 GitHub 開返一個新 repo（或者用返`bossfdao/pfinai`如果account仲喺度），
   `git init` + commit + push 呢份快照上去。
3. 跟返 `README.md` 嘅步驟：開 Supabase/Neon（2.B用，如果唔需要2.B可以skip）、
   開 Vercel account import repo、填返 `.env.example` 列出嘅所有環境變數
   （最少要有 `GEMINI_API_KEY` 先至AI抽取功能work，如果只係要睇果份靜態
   pitch-deck demo，其實淨係`public/pfinai-platform.html`本身就已經係
   完全自包含、唔需要任何後台服務都可以直接用瀏覽器打開睇）。
4. 如果搵唔返任何原始碼備份，淨係得呢份文件本身：可以將第4、5、6節畀任何
   有agentic coding能力嘅AI（Claude Code、Cursor、ChatGPT with Code
   Interpreter等），佢哋應該有能力根據呢份文件嘅結構描述、設計系統、同
   商業邏輯描述（尤其`pfCalc.ts`同`gemini.ts`嘅演算法同prompt已經完整複述
   喺文件入面），喺一兩個對話之內重寫出一個行為上非常接近嘅版本——雖然唔會
   係byte-for-byte一樣（始終7900幾行嘅HTML/CSS/JS唔可能靠文字描述完美複製），
   但核心架構、設計語言、商業邏輯、同過去所有重要決策嘅「點解會係咁」都已經
   記錄晒喺呢份文件，唔會變成完全摸黑重新構思一次。
5. **最緊要記住嘅三條紀律**（就算乜程式碼細節都唔記得，記住呢三條都已經
   贏咗大半）：
   - 改動一律先喺 `preview` 分支做，使用者講「Publish」先merge去`main`。
   - 改完HTML/JS之後，一定要用`node --check`驗證語法 + 用artifact-emulator
     實際截圖睇效果，先至當完成。
   - 對住 `public/pfinai-platform.html` 做任何搜尋，一定要先確認邊幾行係
     內嵌嘅Chart.js/pdf.js超長行，然後避開佢哋，唔好整檔案冚唪唥search。
