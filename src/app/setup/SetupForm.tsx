"use client";

import { useState } from "react";

export default function SetupForm() {
  const [secret, setSecret] = useState("");
  const [orgName, setOrgName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/setup/first-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret, orgName, email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "設定失敗");
      } else {
        setResult(`開戶成功！公司：${orgName}，登入電郵：${data.email}。而家可以去「登入」畫面用呢組電郵／密碼登入。`);
      }
    } catch {
      setError("網絡錯誤，請重試");
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    return (
      <div style={{ maxWidth: 420 }}>
        <p style={{ color: "#5BA37E", lineHeight: 1.8 }}>{result}</p>
        <a href="/login" style={{ color: "#F3DFAE" }}>
          → 前往登入
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 420, display: "flex", flexDirection: "column", gap: 14 }}>
      <div>
        <label style={{ display: "block", fontSize: 13, color: "#A9BDAF", marginBottom: 4 }}>
          設定暗碼（同你喺Vercel填嘅SETUP_SECRET一樣）
        </label>
        <input
          type="password"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #333", background: "#112C1E", color: "#ECE8DD" }}
        />
      </div>
      <div>
        <label style={{ display: "block", fontSize: 13, color: "#A9BDAF", marginBottom: 4 }}>公司／經紀行名稱</label>
        <input
          value={orgName}
          onChange={(e) => setOrgName(e.target.value)}
          placeholder="例如：XX保險經紀有限公司"
          style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #333", background: "#112C1E", color: "#ECE8DD" }}
        />
      </div>
      <div>
        <label style={{ display: "block", fontSize: 13, color: "#A9BDAF", marginBottom: 4 }}>你嘅登入電郵</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #333", background: "#112C1E", color: "#ECE8DD" }}
        />
      </div>
      <div>
        <label style={{ display: "block", fontSize: 13, color: "#A9BDAF", marginBottom: 4 }}>設定登入密碼（至少8個字符）</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #333", background: "#112C1E", color: "#ECE8DD" }}
        />
      </div>
      {error && <p style={{ color: "#C25B52", fontSize: 13 }}>{error}</p>}
      <button
        type="submit"
        disabled={loading}
        style={{ padding: 12, borderRadius: 8, background: "#C9A869", border: "none", fontWeight: 600, cursor: loading ? "default" : "pointer" }}
      >
        {loading ? "設定緊…" : "建立第一個管理員帳戶"}
      </button>
    </form>
  );
}
