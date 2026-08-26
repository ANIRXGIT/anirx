import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { revokeSession, SESSION_COOKIE } from "@/server/vault/auth";
import { flushStore, primeStore } from "@/server/vault/store";

export const dynamic = "force-dynamic";

/** POST /api/vault/auth/logout — revokes the server-side session. */
export async function POST() {
  await primeStore();
  const store = await cookies();
  revokeSession(store.get(SESSION_COOKIE)?.value);
  await flushStore();
  store.delete(SESSION_COOKIE);
  return NextResponse.json({ ok: true });
}
