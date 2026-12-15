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
