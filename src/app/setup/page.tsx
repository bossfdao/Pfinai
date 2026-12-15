import SetupForm from "./SetupForm";

export default function SetupPage() {
  return (
    <main style={{ maxWidth: 600, margin: "0 auto", padding: "80px 24px" }}>
      <h1 style={{ fontSize: 22 }}>首次設定：建立你公司嘅第一個帳戶</h1>
      <p style={{ color: "#A9BDAF", fontSize: 13, marginTop: 8, lineHeight: 1.8 }}>
        呢個頁面只可以用一次（開咗第一間公司戶口之後呢度就會自動鎖咗），
        唔使寫code、唔使掂資料庫，填好落面就得。
      </p>
      <div style={{ marginTop: 28 }}>
        <SetupForm />
      </div>
    </main>
  );
}
