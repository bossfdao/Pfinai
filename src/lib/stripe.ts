import Stripe from "stripe";

// 需要你喺 Stripe Dashboard 開戶後，將 Secret key 填落 .env 嘅 STRIPE_SECRET_KEY
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_placeholder", {
  apiVersion: "2024-06-20"
});

// 範例：每間經紀公司月費訂閱方案（你可以喺 Stripe Dashboard 自己建立 Price，再填返 ID）
export const PLAN_PRICE_IDS = {
  starter: process.env.STRIPE_PRICE_STARTER || "",
  pro: process.env.STRIPE_PRICE_PRO || ""
};
