# PFin AI — 獨立平台（Next.js 版）

呢個係由 claude.ai artifact demo 升級版嘅**獨立網站**骨架：唔再依賴 Anthropic 嘅帳戶／主機，
全部代碼、資料庫、網址都係你自己名下嘅戶口，就算你嘅 Claude 帳戶有任何問題，呢個網站都照跑唔受影響
——因為由頭到尾，Claude 淨係負責「寫代碼」嗰部分，唔負責「營運」嗰部分。

## 已經搭好嘅嘢

- **多租戶架構**：每間經紀公司係一個 `Organization`，底下嘅 `User`／`Insurer`／`Product` 完全獨立
- **多種登入方式**：Email＋密碼、Google OAuth（骨架已做，其他 Provider 可以照辦煮碗加）
- **Stripe 訂閱收費骨架**：建立 Checkout、處理 webhook 更新訂閱狀態
- **保險公司／產品 CRUD API**：`/api/insurers`、`/api/products`（已做好公司資料隔離）
- **基本頁面**：首頁、登入頁、後台 dashboard
- **AI抽單（核心功能）**：`/dashboard/illustration` — 業務員上載保險公司嘅計劃書(illustration) PDF，
  用Claude API自動抽取保證/非保證現金價值、保費、保單貨幣等逐年數據，存入`IllustrationCase`，
  並即時試算融資後效益（貸款餘額、累積利息、逐年淨值），業務員核對後可標記為「已核對」。
  支援躉繳（single premium）同年繳（annual premium）兩種保費結構。
  需要喺`.env`填`ANTHROPIC_API_KEY`（去 https://console.anthropic.com 開戶、入Billing、攞key）。
- **`/setup`首次設定頁**：唔使寫code／唔使掂資料庫，喺瀏覽器填個表就可以建立你公司嘅第一個
  管理員帳戶。用一次之後會自動鎖咗（資料庫已經有公司嘅話會拒絕）。

## 你需要開嘅戶口（獨立於 Claude／Anthropic，全部用你自己個email）

| 用途 | 建議服務 | 做咩 |
|---|---|---|
| 資料庫 | [Supabase](https://supabase.com)（免費額已夠起步） | 開個新project，攞個 Postgres connection string |
| 主機部署 | [Vercel](https://vercel.com) | 連去你嘅 GitHub repo，一按部署，之後連自己domain都喺呢度做 |
| 收費 | [Stripe](https://dashboard.stripe.com) | 開戶、攞 API key、建立月費 Price |
| Google登入（如果要） | [Google Cloud Console](https://console.cloud.google.com) | 開 OAuth 用戶端，填返你個domain做 redirect URI |
| Domain | 你話緊買緊嗰間（GoDaddy/Namecheap都得） | 買咗之後跟 Vercel 嘅教學加 DNS record |

## 本機開發

```bash
npm install
cp .env.example .env     # 然後填返上面嘅 key
npx prisma migrate dev --name init
npm run dev
```

打開 http://localhost:3000

## 部署去自己嘅Vercel + 自己domain

1. 將呢個repo推上你自己GitHub帳戶（已經做咗）
2. 去 [vercel.com](https://vercel.com) 用你自己個GitHub帳戶登入 → Import呢個repo
3. 喺 Vercel 嘅 Environment Variables 度，填返 `.env` 入面所有變數（DATABASE_URL、STRIPE_SECRET_KEY等）
4. 部署完成後，Vercel 會俾你一個 `xxx.vercel.app` 網址
5. 去 Vercel 項目設定 → Domains → 加你買咗嘅domain，跟住佢俾嘅DNS指示返去domain註冊商填（通常係CNAME record）
6. 記得將 `NEXTAUTH_URL` 同 `NEXT_PUBLIC_APP_URL` 改成你正式嘅domain

## Stripe 接通

1. Stripe Dashboard → Developers → API keys，攞 Secret key 填落 `STRIPE_SECRET_KEY`
2. Products → 建立訂閱方案（例如「月費 Starter」），攞個 Price ID 填落 `STRIPE_PRICE_STARTER`
3. Developers → Webhooks → 加網址 `https://你個domain/api/stripe/webhook`，攞 Signing secret 填落 `STRIPE_WEBHOOK_SECRET`

## Google OAuth 登入接通

1. Google Cloud Console → 建立項目 → OAuth同意畫面 → 建立憑證（OAuth用戶端ID，類型揀「網頁應用程式」）
2. Authorized redirect URI 填：`https://你個domain/api/auth/callback/google`
3. 攞 Client ID／Secret 填落 `.env`

## 下一步可以擴充

- 將 claude.ai artifact 嗰套「上載文件＋AI自動分類」邏輯搬過嚟（用 Supabase Storage 存檔案＋OpenAI/Claude API做分類）
- 加「邀請隊員」功能，等同一間公司嘅Agent可以自己加入
- 加Admin角色專屬畫面，管理多間Organization（平台擁有者後台）
