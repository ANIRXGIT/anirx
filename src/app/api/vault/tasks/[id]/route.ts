import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSession } from "@/server/vault/auth";
import { rebalanceDay } from "@/server/vault/rewards";
import { getStore, flushStore, primeStore, type LedgerEntry, type Task } from "@/server/vault/store";

export const dynamic = "force-dynamic";

/**
 * PATCH /api/vault/tasks/[id] — actions: complete | reopen | rollover | delete.
 * Completion writes an immutable ledger entry (auditable reward history).
 */
export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const store = await cookies();
  if (!getSession(store.get("anirx_vault_session")?.value)) {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }

  await primeStore();
  const { id } = await ctx.params;
  const body = await request.json().catch(() => null);
  const action = body?.action;

  const result = getStore().mutate((d) => {
    const task = d.tasks.find((t) => t.id === id);
    if (!task) return { ok: false as const, error: "NOT_FOUND" };

    if (action === "complete") {
      if (task.status === "completed") return { ok: true as const };
      task.status = "completed";
      task.completedAt = Date.now();
      const entry: LedgerEntry = {
        id: `l-${crypto.randomUUID().slice(0, 12)}`,
        date: task.scheduledDate,
        taskId: task.id,
        taskTitle: task.title,
        amount: task.rewardValue,
        reason: "task_completed",
        at: Date.now(),
      };
      d.ledger.push(entry);
      return { ok: true as const };
    }

    if (action === "reopen") {
      if (task.status !== "completed") return { ok: true as const };
      // Reversal removes the ledger entry — history stays consistent.
      d.ledger = d.ledger.filter((l) => !(l.taskId === task.id && l.reason === "task_completed"));
      task.status = "pending";
      delete task.completedAt;
      return { ok: true as const };
    }

    if (action === "rollover") {
      if (task.status === "completed") return { ok: false as const, error: "ALREADY_COMPLETED" };
      const tomorrow = nextDayKey(task.scheduledDate);
      const rolled: Task = {
        ...task,
        id: `t-${crypto.randomUUID().slice(0, 12)}`,
        scheduledDate: tomorrow,
        status: "pending",
        completedAt: undefined,
        rolledFromId: task.id,
        rolloverCount: task.rolloverCount + 1,
        createdAt: Date.now(),
      };
      // original stays as record of the skipped day
      d.tasks.push(rolled);
      d.tasks = rebalanceDay(d.tasks, tomorrow, d.settings.dailyRewardPool);
      return { ok: true as const, newId: rolled.id };
    }

    if (action === "delete") {
      d.tasks = d.tasks.filter((t) => t.id !== id);
      d.tasks = rebalanceDay(d.tasks, task.scheduledDate, d.settings.dailyRewardPool);
      return { ok: true as const };
    }

    return { ok: false as const, error: "UNKNOWN_ACTION" };
  });

  await flushStore();
  if (!result.ok) {
    return NextResponse.json(result, { status: result.error === "NOT_FOUND" ? 404 : 400 });
  }
  return NextResponse.json(result);
}

function nextDayKey(key: string): string {
  const [y, m, day] = key.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, day));
  dt.setUTCDate(dt.getUTCDate() + 1);
  return dt.toISOString().slice(0, 10);
}
