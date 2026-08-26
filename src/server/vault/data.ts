import { vaultEnv } from "./config";
import { hashPassword, sha256 } from "./crypto";
import { earnedForDay, rebalanceDay, remainingCount, streak } from "./rewards";
import { getStore, type DailyCheckIn, type Task } from "./store";

/**
 * VAULT DATA — the repository layer. Pages and API routes call these
 * functions only; the storage driver lives behind them.
 */

/** YYYY-MM-DD for "now" in the owner's timezone (default Asia/Kolkata). */
export function dayKey(date = new Date()): string {
  const tz = vaultEnv().timezone;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
  return parts; // en-CA gives YYYY-MM-DD
}

export function lastNDayKeys(n: number, from = new Date()): string[] {
  const keys: string[] = [];
  const cursor = new Date(from);
  for (let i = 0; i < n; i++) {
    keys.push(dayKey(cursor));
    cursor.setDate(cursor.getDate() - 1);
  }
  return keys;
}

/** First boot: owner password fallback + starter schedule + primary goal. */
export function ensureBootstrap(): void {
  getStore().mutate((d) => {
    const now = Date.now();
    if (!d.users[0].passwordHash) {
      // Dev bootstrap without env credentials — dev mode only.
      d.users[0].passwordHash = hashPassword("aniera-dev");
      console.warn("[VAULT][BOOTSTRAP] No credentials configured — created DEV password 'aniera-dev'. Never use in production.");
    }
    if (d.tasks.length === 0) {
      const today = dayKey();
      const seeds: Array<Pick<Task, "title" | "category" | "required" | "priority" | "weight"> & { description?: string }> = [
        { title: "Gym — full training session", category: "gym", required: true, priority: "high", weight: 2 },
        { title: "Protein target hit", category: "health", required: true, priority: "normal", weight: 2 },
        { title: "Deep study block — CSE", category: "study", required: false, priority: "high", weight: 1 },
        { title: "Code — ASTRA progress", category: "coding", required: false, priority: "normal", weight: 1 },
        { title: "Editing — client delivery work", category: "editing", required: false, priority: "normal", weight: 1 },
        { title: "HOSTELMART — move one thing forward", category: "project", required: false, priority: "normal", weight: 1 },
        { title: "Read / learn something new", category: "personal", required: false, priority: "normal", weight: 1 },
        { title: "Daily shutdown — plan tomorrow", category: "admin", required: false, priority: "normal", weight: 1, description: "Close the day: check-in, roll over what matters." },
      ];
      d.tasks = seeds.map((s) => ({
        id: `t-${sha256(s.title + today).slice(0, 10)}`,
        title: s.title,
        description: s.description,
        category: s.category,
        priority: s.priority,
        required: s.required,
        status: "pending" as const,
        scheduledDate: today,
        rewardValue: 0,
        weight: s.weight,
        createdAt: now,
        rolloverCount: 0,
        seeded: true,
      }));
      d.tasks = rebalanceDay(d.tasks, today, d.settings.dailyRewardPool);
    }
    if (d.goals.length === 0) {
      d.goals.push({
        id: "g-primary",
        title: "[ADD PRIMARY GOAL]",
        description: "Set your primary goal in Goals.",
        horizon: "primary",
        active: true,
        createdAt: Date.now(),
      });
    }
  });
}

export interface DaySummary {
  date: string;
  pool: number;
  totalTasks: number;
  completed: number;
  remaining: number;
  earned: number;
  completionPct: number;
  streak: number;
}

export function getTodaySummary(): DaySummary {
  ensureBootstrap();
  const d = getStore().load();
  const date = dayKey();
  const total = d.tasks.filter((t) => t.scheduledDate === date).length;
  const completed = d.tasks.filter((t) => t.scheduledDate === date && t.status === "completed").length;
  return {
    date,
    pool: d.settings.dailyRewardPool,
    totalTasks: total,
    completed,
    remaining: remainingCount(d.tasks, date),
    earned: earnedForDay(d.ledger, date),
    completionPct: total === 0 ? 0 : Math.round((completed / total) * 100),
    streak: streak(d.tasks, date, lastNDayKeys(60)),
  };
}

export function getPrimaryGoal() {
  ensureBootstrap();
  const d = getStore().load();
  return d.goals.find((g) => g.active && g.horizon === "primary") ?? null;
}

export function getTasksForDate(date: string): Task[] {
  ensureBootstrap();
  return getStore()
    .load()
    .tasks.filter((t) => t.scheduledDate === date)
    .sort((a, b) => Number(b.required) - Number(a.required) || a.createdAt - b.createdAt);
}

export function getCheckIn(date: string): DailyCheckIn | null {
  return getStore().load().checkins[date] ?? null;
}
