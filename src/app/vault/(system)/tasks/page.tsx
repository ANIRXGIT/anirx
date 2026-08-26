import { getTasksForDate, getTodaySummary } from "@/server/vault/data";
import { earnedForDay } from "@/server/vault/rewards";
import { getStore } from "@/server/vault/store";
import { TaskList } from "@/components/vault/TaskList";

export const dynamic = "force-dynamic";

/**
 * TASKS — the full working surface for today's schedule.
 * Rollover lineage, weights, and reward snapshots are visible here.
 */
export default function TasksPage() {
  const summary = getTodaySummary();
  const tasks = getTasksForDate(summary.date);
  const ledger = getStore()
    .load()
    .ledger.filter((l) => l.date === summary.date)
    .slice(-12)
    .reverse();

  return (
    <div className="mx-auto flex max-w-[1100px] flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="vn-label">TASKS</p>
          <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight md:text-3xl">
            TODAY&apos;S SCHEDULE
          </h1>
        </div>
        <p className="font-mono text-[10px] tracking-[0.25em] text-[var(--vn-dim)]">
          EARNED ₹{earnedForDay(getStore().load().ledger, summary.date).toFixed(0)} / POOL ₹
          {summary.pool.toFixed(0)}
        </p>
      </header>

      <section className="vn-panel p-5">
        <TaskList
          date={summary.date}
          tasks={tasks.map((t) => ({
            id: t.id,
            title: t.title,
            description: t.description,
            category: t.category,
            priority: t.priority,
            required: t.required,
            status: t.status,
            rewardValue: t.rewardValue,
            rolloverCount: t.rolloverCount,
          }))}
        />
      </section>

      <section className="vn-panel p-5" aria-label="Reward ledger">
        <p className="vn-label">LEDGER — TODAY</p>
        {ledger.length === 0 ? (
          <p className="mt-4 font-mono text-[10px] tracking-[0.3em] text-[var(--vn-faint)]">
            NO ENTRIES YET
          </p>
        ) : (
          <ul className="mt-3 flex flex-col">
            {ledger.map((l) => (
              <li key={l.id} className="flex items-baseline justify-between gap-4 border-b border-[var(--vn-line)] py-2 last:border-none">
                <span className="truncate font-mono text-[11px] text-[var(--vn-dim)]">{l.taskTitle}</span>
                <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--vn-accent)]">
                  +₹{l.amount.toFixed(0)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
