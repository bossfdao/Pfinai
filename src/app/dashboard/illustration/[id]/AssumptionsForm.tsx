"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AssumptionsForm({
  caseId,
  financingRatio,
  referenceRate,
  status
}: {
  caseId: string;
  financingRatio: number;
  referenceRate: number;
  status: string;
}) {
  const router = useRouter();
  const [ratio, setRatio] = useState(financingRatio);
  const [rate, setRate] = useState(referenceRate);
  const [saving, setSaving] = useState(false);

  async function save(extra: Record<string, unknown> = {}) {
    setSaving(true);
    await fetch(`/api/illustration/${caseId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ financingRatio: ratio, referenceRate: rate, ...extra })
    });
    setSaving(false);
    router.refresh();
  }

  return (
    <div
      style={{
        display: "flex",
        gap: 24,
        alignItems: "flex-end",
        flexWrap: "wrap",
        background: "#0D2419",
        border: "1px solid #223",
        borderRadius: 8,
        padding: 20,
        marginTop: 20
      }}
    >
      <div>
        <label style={{ display: "block", fontSize: 12, color: "#A9BDAF", marginBottom: 4 }}>融資成數</label>
        <input
          type="number"
          step={0.05}
          min={0}
          max={1}
          value={ratio}
          onChange={(e) => setRatio(parseFloat(e.target.value))}
          style={{ width: 100, padding: "8px 10px", borderRadius: 6, border: "1px solid #2A3A30", background: "#06110C", color: "#EDEAE0" }}
        />
      </div>
      <div>
        <label style={{ display: "block", fontSize: 12, color: "#A9BDAF", marginBottom: 4 }}>參考年利率</label>
        <input
          type="number"
          step={0.001}
          min={0}
          max={0.3}
          value={rate}
          onChange={(e) => setRate(parseFloat(e.target.value))}
          style={{ width: 100, padding: "8px 10px", borderRadius: 6, border: "1px solid #2A3A30", background: "#06110C", color: "#EDEAE0" }}
        />
      </div>
      <button
        onClick={() => save()}
        disabled={saving}
        style={{ background: "#153524", color: "#F3DFAE", border: "1px solid #C9A869", borderRadius: 6, padding: "8px 18px", fontSize: 13, cursor: "pointer" }}
      >
        重新計算
      </button>
      {status === "extracted" && (
        <button
          onClick={() => save({ status: "reviewed" })}
          disabled={saving}
          style={{ background: "#C9A869", color: "#0B1510", border: "none", borderRadius: 6, padding: "8px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}
        >
          確認核對無誤
        </button>
      )}
    </div>
  );
}
