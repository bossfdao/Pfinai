"use client";
import { signIn } from "next-auth/react";
import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleCredentialsLogin(e: React.FormEvent) {
    e.preventDefault();
    const res = await signIn("credentials", { email, password, redirect: false });
    if (res?.error) setError("登入失敗，請檢查電郵／密碼");
    else window.location.href = "/dashboard";
  }

  return (
    <main className="page-shell page-shell--narrow">
      <div className="eyebrow">PFin AI</div>
      <h1 className="page-title" style={{ marginBottom: 28 }}>
        登入 <span className="gold-text">保費融資智能平台</span>
      </h1>

      <div className="card">
        <form onSubmit={handleCredentialsLogin}>
          <div className="field">
            <label>電郵</label>
            <input
              className="input"
              type="email"
              placeholder="你的登入電郵"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="field">
            <label>密碼</label>
            <input
              className="input"
              type="password"
              placeholder="密碼"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && <p className="error-text" style={{ marginBottom: 14 }}>{error}</p>}
          <button type="submit" className="btn btn-gold btn-block">
            用電郵登入
          </button>
        </form>

        <div style={{ margin: "20px 0", textAlign: "center", color: "var(--ink-faint)", fontSize: 12 }}>
          或者
        </div>

        <button
          onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
          className="btn btn-white btn-block"
        >
          用 Google 登入
        </button>
        <p className="notice" style={{ marginTop: 14 }}>
          （Google 登入需要先喺 .env 填好 GOOGLE_CLIENT_ID／SECRET 先會生效）
        </p>
      </div>
    </main>
  );
}
