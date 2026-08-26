"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export interface CheckInView {
  didToday: string;
  productivity: number;
  wentWell: string;
  wentBadly: string;
  felt: string;
  changeTomorrow: string;
}

/**
 * The daily check-in — small now, extensible later. One upsert per day.
 */
export function CheckInCard({ date, existing }: { date: string; existing: CheckInView | null }) {
  const router = useRouter();
  const [open, setOpen] = useState(!existing);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [, startTransition] = useTransition();
  const [form, setForm] = useState<CheckInView>(
    existing ?? { didToday: "", productivity: 3, wentWell: "", wentBadly: "", felt: "", changeTomorrow: "" },
  );

  function set<K extends keyof CheckInView>(key: K, value: CheckInView[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await fetch("/api/vault/checkin", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...form, date }),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      setSaved(true);
      setOpen(false);
      startTransition(() => router.refresh());
    }
  }

  return (
    <div className="vn-panel p-5">
      <div className="flex items-center justify-between">
        <p className="vn-label">DAILY CHECK-IN</p>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="font-mono text-[9px] tracking-[0.25em] text-[var(--vn-dim)] transition-colors hover:text-[var(--vn-accent)]"
        >
          {open ? "CLOSE" : existing ? "EDIT" : "+ CHECK IN"}
        </button>
      </div>

      {!open && existing && (
        <div className="mt-3 flex flex-col gap-2 font-mono text-[11px] leading-relaxed text-[var(--vn-dim)]">
          <p>
            <span className="text-[var(--vn-accent)]">{"PRODUCTIVITY — "}</span>
            {"◆".repeat(existing.productivity)}
            <span className="text-[var(--vn-faint)]">{"◇".repeat(5 - existing.productivity)}</span>
          </p>
          {existing.didToday && <p className="truncate">DID — {existing.didToday}</p>}
          {existing.changeTomorrow && <p className="truncate">TOMORROW — {existing.changeTomorrow}</p>}
          {saved && <p className="text-[9px] tracking-[0.3em] text-[var(--vn-data)]">SAVED</p>}
        </div>
      )}

      {open && (
        <form onSubmit={save} className="mt-4 flex flex-col gap-3">
          <Field label="WHAT DID I DO TODAY?" value={form.didToday} onChange={(v) => set("didToday", v)} />
          <div className="flex items-center gap-3">
            <span className="vn-label w-[130px] shrink-0">PRODUCTIVITY</span>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={form.productivity}
              onChange={(e) => set("productivity", Number(e.target.value))}
              className="flex-1 accent-[#e8b23c]"
              aria-label="Productivity"
            />
            <span className="w-6 text-center font-mono text-[12px] text-[var(--vn-accent)]">{form.productivity}</span>
          </div>
          <Field label="WHAT WENT WELL?" value={form.wentWell} onChange={(v) => set("wentWell", v)} />
          <Field label="WHAT WENT BADLY?" value={form.wentBadly} onChange={(v) => set("wentBadly", v)} />
          <Field label="HOW DID I FEEL?" value={form.felt} onChange={(v) => set("felt", v)} />
          <Field label="CHANGE TOMORROW?" value={form.changeTomorrow} onChange={(v) => set("changeTomorrow", v)} />
          <div className="flex justify-end pt-1">
            <button type="submit" disabled={busy} className="vn-btn vn-btn--primary">
              {busy ? "SAVING…" : "SAVE CHECK-IN"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
      <span className="vn-label w-[130px] shrink-0">{label}</span>
      <input
        className="vn-input"
        value={value}
        maxLength={500}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
