"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function UploadForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [clientLabel, setClientLabel] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("請先揀一份PDF保單計劃書");
      return;
    }
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);
    if (clientLabel) formData.append("clientLabel", clientLabel);

    try {
      const res = await fetch("/api/illustration/extract", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "抽取失敗，請重試");
        setLoading(false);
        return;
      }
      router.push(`/dashboard/illustration/${data.illustrationCase.id}`);
    } catch {
      setError("網絡錯誤，請重試");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label>客戶代號（選填，例如「客戶A」，請勿填寫真實姓名／身份證等個人資料）</label>
        <input
          className="input"
          value={clientLabel}
          onChange={(e) => setClientLabel(e.target.value)}
          placeholder="客戶A"
        />
      </div>

      <div className="field">
        <label>保險公司計劃書 PDF（上限20MB）</label>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          style={{ color: "var(--ink)" }}
        />
      </div>

      {error && <p className="error-text" style={{ marginBottom: 16 }}>{error}</p>}

      <button type="submit" disabled={loading} className="btn btn-gold">
        {loading ? "AI讀緊PDF，大約需時10-30秒…" : "開始AI抽取"}
      </button>

      <p className="notice" style={{ marginTop: 20, lineHeight: 1.6 }}>
        抽取完成後，業務員仍需核對AI讀取嘅數字是否同原文件一致先可以對外使用。
        本平台資料及計算結果僅供參考，實際條款以保險公司及銀行最終確認為準。
      </p>
    </form>
  );
}
