export default function HomePage() {
  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "80px 24px" }}>
      <div style={{ fontSize: 12, letterSpacing: 2, color: "#C9A869", textTransform: "uppercase" }}>
        PFin AI · Premium Financing Intelligence
      </div>
      <h1 style={{ fontSize: 34, marginTop: 16, lineHeight: 1.3 }}>
        保費融資 AI 平台 — 獨立版骨架
      </h1>
      <p style={{ color: "#A9BDAF", marginTop: 16, lineHeight: 1.8 }}>
        呢個係由 claude.ai artifact demo 升級到獨立網站嘅起點：多租戶帳戶、OAuth 登入、
        Stripe 訂閱收費、自己嘅資料庫，全部已經有骨架，可以逐步擴充。
      </p>
      <a
        href="/login"
        style={{
          display: "inline-block", marginTop: 28, padding: "12px 24px",
          background: "#C9A869", color: "#0D2419", borderRadius: 8,
          textDecoration: "none", fontWeight: 600
        }}
      >
        前往登入 →
      </a>
    </main>
  );
}
