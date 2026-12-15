# PFin AI — Artifact Demo 備份

呢個資料夾係 claude.ai artifact（展示版）嘅原始碼備份，用嚟做保底／版本記錄，
同隔籬 `src/`（獨立 Next.js 平台）係兩個獨立嘅嘢，唔好混淆：

- `index.html` — 單頁demo嘅完整原始碼。而家發布緊喺 claude.ai 嘅 artifact
  （slug `3369a8dc-1031-4274-a6a0-311f48e1574d`，
  https://claude.ai/artifact/7MDuRNodnT7ywDnCh96QaG ），用模擬數據展示
  首頁、AI建議書完整版（連6款風格、效益摘要分享版）、業務員操作流程、AI對話框、後台管理示意。
- `checklist.html` — 功能／畫面檢查清單（工作用，非客戶展示內容）。
- `home_v2.png` ～ `home_v6.png`、`retheme_home.png`、`retheme_proposal.png`、
  `templates_full.png` — 過往設計迭代嘅截圖存檔。

## 點樣update呢個備份

呢份copy係由 claude.ai artifact 嗰邊手動同步過嚟，**唔係自動雙向同步**。
每次喺 claude.ai 果邊改完個artifact，想備份返GitHub嘅話，淨係需要叫Claude
「push個backup去github」，Claude就會將最新版 `index.html` 覆蓋呢度再commit。

## 部署去自己嘅domain（靜態demo，5分鐘搞掂）

呢份`index.html`係單一靜態檔案，冇後台、冇資料庫，所以唔使搞Next.js嗰套（`src/`入面個獨立平台），
直接用靜態網站主機部署就得，步驟如下：

1. 去 [vercel.com](https://vercel.com)，用你自己GitHub帳戶登入（免費）
2. 右上角「Add New...」→「Project」→ Import `bossfdao/Pfinai` 呢個repo
3. 入面有個「Root Directory」設定，撳「Edit」揀呢個`artifact-demo`資料夾（唔好揀repo root，
   因為repo root係另一個Next.js project）
4. Framework Preset揀「Other」（靜態HTML，唔使build command）→ 撳「Deploy」
5. 幾十秒後會攞到一個`xxx.vercel.app`網址，先用呢個試下個demo正唔正常
6. 買咗domain之後：Project→Settings→Domains→加你個domain，跟住Vercel會俾DNS指示
   （通常係CNAME或A record）返去你個domain註冊商（GoDaddy/Namecheap/Cloudflare等）填返
7. DNS通常幾分鐘到幾粒鐘生效，之後你個domain就會直接顯示呢個demo

淨係用嚟做client pitching展示用，裏面全部都係模擬數據。日後真係要做埋真實功能
（連真實保單/銀行資料、登入、多租戶），先至轉用`src/`入面嗰個Next.js獨立平台（見上面）。
