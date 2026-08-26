import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSession } from "@/server/vault/auth";
import { TASK_CATEGORIES, TASK_PRIORITIES } from "@/server/vault/config";
import { dayKey, ensureBootstrap } from "@/server/vault/data";
import { rebalanceDay } from "@/server/vault/rewards";
import { flushStore, getStore, primeStore } from "@/server/vault/store";

export const dynamic = "force-dynamic";

/** POST /api/vault/tasks — create a task (also the future app contract). */
export async function POST(request: Request) {
  const store = await cookies();
  if (!getSession(store.get("anirx_vault_session")?.value)) {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }
  await primeStore();
  ensureBootstrap();

  const body = await request.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const category = body?.category;
  const priority = body?.priority;
  const date = typeof body?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? body.date : dayKey();

  if (!title) return NextResponse.json({ ok: false, error: "TITLE_REQUIRED" }, { status: 400 });
  if (!TASK_CATEGORIES.includes(category)) {
    return NextResponse.json({ ok: false, error: "INVALID_CATEGORY" }, { status: 400 });
  }
  const pri = TASK_PRIORITIES.includes(priority) ? priority : "normal";

  const result = getStore().mutate((d) => {
    const task = {
      id: `t-${crypto.randomUUID().slice(0, 12)}`,
      title,
      description: typeof body?.description === "string" ? body.description.trim() || undefined : undefined,
      category,
      priority: pri,
      required: !!body?.required,
      status: "pending" as const,
      scheduledDate: date,
      rewardValue: 0,
      weight: body?.required ? 2 : 1,
      createdAt: Date.now(),
      rolloverCount: 0,
    };
    d.tasks.push(task);
    d.tasks = rebalanceDay(d.tasks, date, d.settings.dailyRewardPool);
    return task.id;
  });

  await flushStore();
  return NextResponse.json({ ok: true, id: result });
}
