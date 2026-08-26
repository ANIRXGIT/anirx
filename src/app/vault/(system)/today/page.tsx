import { getCheckIn, getPrimaryGoal, getTasksForDate, getTodaySummary } from "@/server/vault/data";
import { TaskList } from "@/components/vault/TaskList";
import { CheckInCard } from "@/components/vault/CheckInCard";

export const dynamic = "force-dynamic";

function formatLongDate(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

/**
 * TODAY — the first screen of the private system.
 * What do I need to do today, what is it worth, where do I stand?
 */
export default function TodayPage() {
  const summary = getTodaySummary();
  const goal = getPrimaryGoal();
  const tasks = getTasksForDate(summary.date);
  const checkin = getCheckIn(summary.date);

  return (
    <div className="mx-auto flex max-w-[1100px] flex-col gap-6">
      {/* header */}
      <header>
        <p className="vn-label">TODAY</p>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight md:text-3xl">
          {formatLongDate(summary.date).toUpperCase()}
        </h1>
      </header>

      {/* reward band */}
      <section aria-label="Today's standing" className="vn-panel grid grid-cols-2 divide-x divide-[var(--vn-line)] sm:grid-cols-4">
        <Stat label="POOL" value={`₹${summary.pool.toFixed(0)}`} />
        <Stat label="EARNED" value={`₹${summary.earned.toFixed(0)}`} accent />
        <Stat label="COMPLETION" value={`${summary.completionPct}%`} />
        <Stat label="STREAK" value={String(summary.streak)} accent />
      </section>

      {/* progress hairline */}
      <div aria-hidden className="h-[3px] w-full bg-[var(--vn-panel-2)]">
        <div
          className="h-full bg-[var(--vn-accent)] transition-all duration-700 [transition-timing-function:var(--ease-luxe)]"
          style={{ width: `${summary.completionPct}%` }}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]">
        {/* main column */}
        <div className="flex min-w-0 flex-col gap-6">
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
            <p className="mt-4 font-mono text-[9px] tracking-[0.25em] text-[var(--vn-faint)]">
              {summary.remaining} REMAINING · ₹{summary.pool.toFixed(0)} DIVIDED ACROSS THE DAY&apos;S TASKS BY WEIGHT
            </p>
          </section>

          <CheckInCard date={summary.date} existing={checkin} />
        </div>

        {/* system rail */}
        <aside className="flex flex-col gap-6">
          <section className="vn-panel p-5" aria-label="Primary goal">
            <p className="vn-label">PRIMARY GOAL</p>
            <p className="mt-3 font-display text-lg font-bold leading-snug tracking-tight text-[var(--vn-ink)]">
              {goal?.title ?? "—"}
            </p>
            {goal?.description && (
              <p className="mt-2 font-edit text-sm italic leading-snug text-[var(--vn-dim)]">{goal.description}</p>
            )}
          </section>

          <section className="vn-panel p-5" aria-label="System summary">
            <p className="vn-label">SYSTEM</p>
            <dl className="mt-3 flex flex-col gap-2.5 font-mono text-[10px] tracking-[0.14em]">
              <Row k="TASKS" v={`${summary.completed}/${summary.totalTasks}`} />
              <Row k="REMAINING" v={String(summary.remaining)} />
              <Row k="STREAK" v={`${summary.streak} DAYS`} />
              <Row k="CURRENCY" v="INR" />
            </dl>
          </section>

          <section className="vn-panel p-5" aria-label="Ledger note">
            <p className="vn-label">AUDIT</p>
            <p className="mt-3 font-mono text-[9px] leading-relaxed tracking-[0.1em] text-[var(--vn-faint)]">
              EVERY COMPLETION WRITES AN IMMUTABLE LEDGER ENTRY. EARNED = Σ LEDGER FOR THE DATE — ALWAYS REPRODUCIBLE.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}

function Stat({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1.5 px-3 py-5">
      <span className="vn-label">{label}</span>
      <span
        className={`font-display text-xl font-extrabold tabular-nums tracking-tight md:text-2xl ${
          accent ? "text-[var(--vn-accent)]" : ""
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-[var(--vn-line)] pb-2 last:border-none last:pb-0">
      <dt className="text-[var(--vn-faint)]">{k}</dt>
      <dd className="text-[var(--vn-dim)]">{v}</dd>
    </div>
  );
}
