import type { LedgerEntry, Task } from "./store";

/**
 * REWARD MATH — pure, deterministic functions.
 *
 * The daily pool is configurable. A day's pool is divided across that
 * day's scheduled tasks proportional to their weight (required tasks
 * default to weight 2 so compulsory items already carry more value;
 * the later penalty model can extend weights without schema changes).
 *
 * Every task stores its computed rewardValue at scheduling time, and
 * every completion writes a ledger entry — so any historical day can be
 * reproduced exactly: earned(day) = Σ ledger amounts for that date.
 */

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Recompute rewardValue snapshots for all pending tasks of a date.
 * Called whenever the task set or the pool changes for that date.
 * Completed tasks keep their original snapshot — history is immutable.
 */
export function rebalanceDay(tasks: Task[], date: string, pool: number): Task[] {
  const day = tasks.filter((t) => t.scheduledDate === date);
  const active = day.filter((t) => t.status === "pending");
  const totalWeight = active.reduce((sum, t) => sum + Math.max(t.weight, 0.01), 0);
  if (active.length === 0 || totalWeight <= 0) return tasks;

  // Distribute by weight; the last task absorbs rounding remainders.
  let distributed = 0;
  return tasks.map((t) => {
    if (t.scheduledDate !== date || t.status !== "pending") return t;
    const isActive = active.includes(t);
    if (!isActive) return t;
    const idx = active.indexOf(t);
    if (idx === active.length - 1) {
      const value = round2(Math.max(pool - distributed, 0));
      distributed += value;
      return { ...t, rewardValue: value };
    }
    const value = round2((pool * Math.max(t.weight, 0.01)) / totalWeight);
    distributed += value;
    return { ...t, rewardValue: value };
  });
}

export function earnedForDay(ledger: LedgerEntry[], date: string): number {
  return round2(
    ledger.filter((l) => l.date === date && l.reason === "task_completed").reduce((s, l) => s + l.amount, 0),
  );
}

export function completedCount(tasks: Task[], date: string): number {
  return tasks.filter((t) => t.scheduledDate === date && t.status === "completed").length;
}

export function totalCount(tasks: Task[], date: string): number {
  return tasks.filter((t) => t.scheduledDate === date).length;
}

export function remainingCount(tasks: Task[], date: string): number {
  return tasks.filter((t) => t.scheduledDate === date && t.status === "pending").length;
}

/** Consecutive days (walking back from `fromDate`) where every required task was completed. */
export function streak(tasks: Task[], fromDate: string, dayKeys: string[]): number {
  const requiredByDay = new Map<string, Task[]>();
  for (const t of tasks) {
    if (!t.required) continue;
    const list = requiredByDay.get(t.scheduledDate) ?? [];
    list.push(t);
    requiredByDay.set(t.scheduledDate, list);
  }
  let count = 0;
  let broken = false;
  for (const key of dayKeys) {
    if (key > fromDate) continue; // skip future keys
    const required = requiredByDay.get(key) ?? [];
    const allDone = required.every((t) => t.status === "completed");
    if (required.length === 0 || allDone) {
      if (!broken && key <= fromDate) count += 1;
    } else {
      broken = true;
      if (key === fromDate) continue; // today with a missed required task doesn't zero history
      break;
    }
  }
  return count;
}
