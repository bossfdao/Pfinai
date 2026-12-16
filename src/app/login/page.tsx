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
    <main style={{ maxWidth: 380, margin: "0 auto", padding: "80px 24px" }}>
      <h1 style={{ fontSize: 22, marginBottom: 24 }}>登入 PFin AI</h1>

      <form onSubmit={handleCredentialsLogin} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <input
          type="email" placeholder="電郵" value={email} onChange={(e) => setEmail(e.target.value)}
          style={{ padding: 10, borderRadius: 8, border: "1px solid #333", background: "#112C1E", color: "#ECE8DD" }}
        />
        <input
          type="password" placeholder="密碼" value={password} onChange={(e) => setPassword(e.target.value)}
          style={{ padding: 10, borderRadius: 8, border: "1px solid #333", background: "#112C1E", color: "#ECE8DD" }}
        />
        {error && <div style={{ color: "#C25B52", fontSize: 13 }}>{error}</div>}
        <button type="submit" style={{ padding: 12, borderRadius: 8, background: "#C9A869", border: "none", fontWeight: 600 }}>
          用電郵登入
        </button>
      </form>

      <div style={{ margin: "20px 0", textAlign: "center", color: "#71897A", fontSize: 12 }}>或者</div>

      <button
        onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
        style={{ width: "100%", padding: 12, borderRadius: 8, background: "#fff", color: "#111", border: "none", fontWeight: 600 }}
      >
        用 Google 登入
      </button>
      <p style={{ marginTop: 14, fontSize: 11.5, color: "#71897A" }}>
        （Google 登入需要先喺 .env 填好 GOOGLE_CLIENT_ID／SECRET 先會生效）
      </p>
    </main>
  );
}
