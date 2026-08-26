import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSession } from "@/server/vault/auth";
import { dayKey } from "@/server/vault/data";
import { flushStore, getStore, primeStore } from "@/server/vault/store";

export const dynamic = "force-dynamic";

/** PUT /api/vault/checkin — upsert the daily check-in. */
export async function PUT(request: Request) {
  const store = await cookies();
  if (!getSession(store.get("anirx_vault_session")?.value)) {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const productivity = Number(body?.productivity);
  const date = typeof body?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? body.date : dayKey();

  if (!(productivity >= 1 && productivity <= 5)) {
    return NextResponse.json({ ok: false, error: "INVALID_PRODUCTIVITY" }, { status: 400 });
  }

  await primeStore();
  const str = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 2000) : "");

  getStore().mutate((d) => {
    d.checkins[date] = {
      date,
      didToday: str(body?.didToday),
      productivity: productivity as 1 | 2 | 3 | 4 | 5,
      wentWell: str(body?.wentWell),
      wentBadly: str(body?.wentBadly),
      felt: str(body?.felt),
      changeTomorrow: str(body?.changeTomorrow),
      updatedAt: Date.now(),
    };
  });

  await flushStore();
  return NextResponse.json({ ok: true });
}
