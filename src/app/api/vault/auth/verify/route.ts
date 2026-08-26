import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { consumeOtp, createSession, SESSION_COOKIE } from "@/server/vault/auth";
import { ensureBootstrap } from "@/server/vault/data";
import { flushStore, primeStore } from "@/server/vault/store";

export const dynamic = "force-dynamic";

/** POST /api/vault/auth/verify — OTP step. Creates the server-side session. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email : "";
  const code = typeof body?.code === "string" ? body.code : "";
  if (!email || !code) {
    return NextResponse.json({ ok: false, error: "MISSING_FIELDS" }, { status: 400 });
  }

  await primeStore();
  if (!consumeOtp(email, code)) {
    return NextResponse.json({ ok: false, error: "INVALID_OTP" }, { status: 401 });
  }

  ensureBootstrap();
  const signed = createSession();
  await flushStore();
  const store = await cookies();
  store.set(SESSION_COOKIE, signed, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });
  return NextResponse.json({ ok: true });
}
