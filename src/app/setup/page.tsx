import SetupForm from "./SetupForm";

export default function SetupPage() {
  return (
    <main className="page-shell" style={{ maxWidth: 600, paddingTop: 80 }}>
      <div className="eyebrow">PFin AI · 首次設定</div>
      <h1 className="page-title">建立你公司嘅第一個帳戶</h1>
      <p className="page-subtitle">
        呢個頁面只可以用一次（開咗第一間公司戶口之後呢度就會自動鎖咗），
        唔使寫code、唔使掂資料庫，填好落面就得。
      </p>
      <div className="card" style={{ marginTop: 28 }}>
        <SetupForm />
      </div>
    </main>
  );
}
