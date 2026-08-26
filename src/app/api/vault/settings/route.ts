import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSession } from "@/server/vault/auth";
import { dayKey } from "@/server/vault/data";
import { rebalanceDay } from "@/server/vault/rewards";
import { flushStore, getStore, primeStore } from "@/server/vault/store";

export const dynamic = "force-dynamic";

/** PATCH /api/vault/settings — configure the daily reward pool (₹). */
export async function PATCH(request: Request) {
  const store = await cookies();
  if (!getSession(store.get("anirx_vault_session")?.value)) {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const pool = Number(body?.dailyRewardPool);
  if (!Number.isFinite(pool) || pool < 0 || pool > 1_000_000) {
    return NextResponse.json({ ok: false, error: "INVALID_POOL" }, { status: 400 });
  }

  await primeStore();
  const today = dayKey();
  getStore().mutate((d) => {
    d.settings.dailyRewardPool = Math.round(pool * 100) / 100;
    // Re-derive pending task values for today so the change takes effect immediately.
    d.tasks = rebalanceDay(d.tasks, today, d.settings.dailyRewardPool);
  });

  await flushStore();
  return NextResponse.json({ ok: true, dailyRewardPool: getStore().load().settings.dailyRewardPool });
}
