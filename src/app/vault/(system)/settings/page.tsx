import { getPrimaryGoal, getTodaySummary } from "@/server/vault/data";
import { PoolEditor } from "@/components/vault/PoolEditor";

export const dynamic = "force-dynamic";

export default function SettingsPage() {
  const summary = getTodaySummary();
  const goal = getPrimaryGoal();

  return (
    <div className="mx-auto flex max-w-[720px] flex-col gap-6">
      <header>
        <p className="vn-label">SETTINGS</p>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight md:text-3xl">SYSTEM CONFIG</h1>
      </header>

      <section className="vn-panel p-5">
        <p className="vn-label">REWARDS</p>
        <p className="mt-3 max-w-[52ch] font-mono text-[10px] leading-relaxed tracking-[0.08em] text-[var(--vn-faint)]">
          THE POOL IS DIVIDED ACROSS TODAY&apos;S PENDING TASKS BY WEIGHT. REQUIRED TASKS CARRY DOUBLE WEIGHT. CHANGING
          THE POOL RE-DERIVES PENDING VALUES FOR TODAY ONLY — COMPLETED LEDGER ENTRIES ARE IMMUTABLE.
        </p>
        <div className="mt-4">
          <PoolEditor pool={summary.pool} />
        </div>
      </section>

      <section className="vn-panel p-5" aria-label="Current primary goal">
        <p className="vn-label">PRIMARY GOAL (CURRENT)</p>
        <p className="mt-3 font-mono text-[12px] text-[var(--vn-dim)]">{goal?.title ?? "—"}</p>
      </section>

      <section className="vn-panel p-5" aria-label="Authentication mode">
        <p className="vn-label">ACCESS</p>
        <p className="mt-3 font-mono text-[10px] leading-relaxed tracking-[0.1em] text-[var(--vn-faint)]">
          PASSWORD + EMAIL OTP · SERVER-SIDE SESSION · 30 DAYS · FAIL-CLOSED WITHOUT SESSION SECRET.
        </p>
      </section>
    </div>
  );
}
