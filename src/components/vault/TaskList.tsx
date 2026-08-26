"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CATEGORY_LABEL, TASK_CATEGORIES, TASK_PRIORITIES, type TaskCategory } from "@/server/vault/config";

export interface TaskView {
  id: string;
  title: string;
  description?: string;
  category: TaskCategory;
  priority: "normal" | "high" | "critical";
  required: boolean;
  status: "pending" | "completed";
  rewardValue: number;
  rolloverCount: number;
}

/**
 * The task surface. Completion hits the API (which writes the ledger),
 * then refreshes the server-rendered numbers. Categories come from the
 * config layer — never hardcoded per component.
 */

const PRIORITY_MARK: Record<string, string> = {
  critical: "◆◆",
  high: "◆",
  normal: "",
};

export function TaskList({ tasks, date }: { tasks: TaskView[]; date: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  async function act(id: string, action: "complete" | "reopen" | "rollover" | "delete") {
    setBusyId(id);
    await fetch(`/api/vault/tasks/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action }),
    }).catch(() => null);
    setBusyId(null);
    startTransition(() => router.refresh());
  }

  return (
    <div className="flex flex-col">
      <div className="mb-3 flex items-center justify-between">
        <p className="vn-label">TASKS — {date}</p>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="border border-[var(--vn-line-strong)] px-2.5 py-1 font-mono text-[9px] tracking-[0.22em] text-[var(--vn-dim)] transition-colors hover:border-[var(--vn-accent)] hover:text-[var(--vn-accent)]"
        >
          {showForm ? "CLOSE" : "+ NEW"}
        </button>
      </div>

      {showForm && (
        <TaskForm
          date={date}
          onDone={() => {
            setShowForm(false);
            startTransition(() => router.refresh());
          }}
        />
      )}

      <ul className="mt-1 flex flex-col">
        {tasks.length === 0 && (
          <li className="py-8 text-center font-mono text-[10px] tracking-[0.3em] text-[var(--vn-faint)]">
            NOTHING SCHEDULED
          </li>
        )}
        {tasks.map((t) => {
          const done = t.status === "completed";
          const busy = busyId === t.id || pending;
          return (
            <li
              key={t.id}
              className={`group flex items-start gap-3 border-b border-[var(--vn-line)] py-3 transition-opacity ${busy ? "opacity-50" : ""}`}
            >
              {/* complete toggle */}
              <button
                type="button"
                aria-label={done ? `Reopen ${t.title}` : `Complete ${t.title}`}
                onClick={() => act(t.id, done ? "reopen" : "complete")}
                disabled={busy}
                className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center border transition-all duration-300 ${
                  done
                    ? "border-[var(--vn-accent)] bg-[var(--vn-accent-dim)]"
                    : "border-[var(--vn-line-strong)] hover:border-[var(--vn-accent)]"
                }`}
              >
                {done && <span aria-hidden className="block h-[6px] w-[6px] rotate-45 bg-[var(--vn-accent)]" />}
              </button>

              {/* body */}
              <div className="min-w-0 flex-1">
                <p
                  className={`truncate font-mono text-[12px] tracking-[0.06em] ${
                    done ? "text-[var(--vn-faint)] line-through" : "text-[var(--vn-ink)]"
                  }`}
                >
                  {PRIORITY_MARK[t.priority] && !done && (
                    <span className="mr-2 text-[var(--vn-danger)]">{PRIORITY_MARK[t.priority]}</span>
                  )}
                  {t.title}
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[8px] tracking-[0.22em] text-[var(--vn-faint)]">
                  <span>{CATEGORY_LABEL[t.category]}</span>
                  {t.required && <span className="text-[var(--vn-accent)]">REQUIRED</span>}
                  {t.rolloverCount > 0 && <span>ROLLED ×{t.rolloverCount}</span>}
                </p>
              </div>

              {/* value + actions */}
              <div className="flex shrink-0 items-center gap-3">
                <span
                  className={`font-mono text-[11px] tabular-nums ${done ? "text-[var(--vn-accent)]" : "text-[var(--vn-dim)]"}`}
                >
                  ₹{t.rewardValue.toFixed(0)}
                </span>
                {!done && (
                  <>
                    <button
                      type="button"
                      title="Roll over to tomorrow"
                      onClick={() => act(t.id, "rollover")}
                      disabled={busy}
                      className="hidden border border-transparent px-1.5 py-0.5 font-mono text-[8px] tracking-[0.18em] text-[var(--vn-faint)] transition-all hover:border-[var(--vn-line-strong)] hover:text-[var(--vn-data)] group-hover:block sm:block"
                    >
                      ROLL
                    </button>
                    <button
                      type="button"
                      title="Delete task"
                      onClick={() => act(t.id, "delete")}
                      disabled={busy}
                      className="hidden border border-transparent px-1.5 py-0.5 font-mono text-[8px] tracking-[0.18em] text-[var(--vn-faint)] transition-all hover:border-[var(--vn-danger)] hover:text-[var(--vn-danger)] group-hover:block sm:block"
                    >
                      DEL
                    </button>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function TaskForm({ date, onDone }: { date: string; onDone: () => void }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TaskCategory>("project");
  const [priority, setPriority] = useState<"normal" | "high" | "critical">("normal");
  const [required, setRequired] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    setError(null);
    const res = await fetch("/api/vault/tasks", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title, category, priority, required, date }),
    }).catch(() => null);
    setBusy(false);
    if (!res || !res.ok) {
      setError("COULD NOT SAVE");
      return;
    }
    setTitle("");
    onDone();
  }

  return (
    <form onSubmit={submit} className="vn-panel mb-4 flex flex-col gap-2.5 p-4">
      <input
        className="vn-input"
        placeholder="TASK TITLE"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={120}
        required
        aria-label="Task title"
      />
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        <label className="flex items-center gap-2">
          <span className="vn-label">TYPE</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as TaskCategory)}
            className="vn-input w-auto py-1.5 pr-6"
            aria-label="Category"
          >
            {TASK_CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-black">
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2">
          <span className="vn-label">PRIORITY</span>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as typeof priority)}
            className="vn-input w-auto py-1.5 pr-6"
            aria-label="Priority"
          >
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p} className="bg-black">
                {p.toUpperCase()}
              </option>
            ))}
          </select>
        </label>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={required}
            onChange={(e) => setRequired(e.target.checked)}
            className="accent-[#e8b23c]"
          />
          <span className="font-mono text-[9px] tracking-[0.25em] text-[var(--vn-accent)]">REQUIRED</span>
        </label>
      </div>
      {error && <p role="alert" className="font-mono text-[10px] text-[var(--vn-danger)]">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="submit" disabled={busy} className="vn-btn vn-btn--primary">
          {busy ? "SAVING…" : "ADD TASK"}
        </button>
      </div>
    </form>
  );
}
