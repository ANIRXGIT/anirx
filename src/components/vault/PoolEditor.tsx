"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

/**
 * The daily reward pool — configurable by the keeper. Changing it
 * re-derives pending task values for today (server-side, deterministic).
 */
export function PoolEditor({ pool }: { pool: number }) {
  const router = useRouter();
  const [value, setValue] = useState(String(pool));
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<"idle" | "saved" | "error">("idle");
  const [, startTransition] = useTransition();

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0) {
      setState("error");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/vault/settings", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ dailyRewardPool: n }),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      setState("saved");
      startTransition(() => router.refresh());
    } else {
      setState("error");
    }
  }

  return (
    <form onSubmit={save} className="flex items-end gap-3">
      <label className="flex flex-col gap-1.5">
        <span className="vn-label">DAILY POOL (₹)</span>
        <input
          className="vn-input w-[120px]"
          type="number"
          min={0}
          max={1000000}
          step={1}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setState("idle");
          }}
          aria-label="Daily reward pool"
        />
      </label>
      <button type="submit" disabled={busy} className="vn-btn">
        {busy ? "…" : "SET"}
      </button>
      {state === "saved" && <span className="pb-2 font-mono text-[9px] tracking-[0.25em] text-[var(--vn-data)]">SAVED</span>}
      {state === "error" && <span className="pb-2 font-mono text-[9px] tracking-[0.25em] text-[var(--vn-danger)]">INVALID</span>}
    </form>
  );
}
