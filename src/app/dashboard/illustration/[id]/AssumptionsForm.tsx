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
    <div className="card card--tight" style={{ display: "flex", gap: 24, alignItems: "flex-end", flexWrap: "wrap", marginTop: 20 }}>
      <div className="field" style={{ marginBottom: 0 }}>
        <label>融資成數</label>
        <input
          className="input"
          type="number"
          step={0.05}
          min={0}
          max={1}
          value={ratio}
          onChange={(e) => setRatio(parseFloat(e.target.value))}
          style={{ width: 100 }}
        />
      </div>
      <div className="field" style={{ marginBottom: 0 }}>
        <label>參考年利率</label>
        <input
          className="input"
          type="number"
          step={0.001}
          min={0}
          max={0.3}
          value={rate}
          onChange={(e) => setRate(parseFloat(e.target.value))}
          style={{ width: 100 }}
        />
      </div>
      <button onClick={() => save()} disabled={saving} className="btn btn-ghost btn-sm">
        重新計算
      </button>
      {status === "extracted" && (
        <button onClick={() => save({ status: "reviewed" })} disabled={saving} className="btn btn-gold btn-sm">
          確認核對無誤
        </button>
      )}
    </div>
  );
}
