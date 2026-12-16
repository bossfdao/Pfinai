export default function HomePage() {
  return (
    <main className="page-shell" style={{ maxWidth: 820, paddingTop: 100 }}>
      <div className="eyebrow">PFin AI · Premium Financing Intelligence</div>
      <h1 className="page-title" style={{ fontSize: 36, marginTop: 16, lineHeight: 1.3 }}>
        保費融資 <span className="gold-text">AI 智能平台</span>
      </h1>
      <p className="page-subtitle" style={{ fontSize: 15, maxWidth: 640 }}>
        由 claude.ai artifact demo 升級到獨立網站的起點：多租戶帳戶、OAuth 登入、
        Stripe 訂閱收費、自己的資料庫，全部已經有骨架，可以逐步擴充。
      </p>
      <a href="/login" className="btn btn-gold" style={{ marginTop: 32 }}>
        前往登入 →
      </a>
    </main>
  );
}
