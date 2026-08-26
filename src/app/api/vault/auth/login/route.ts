import { NextResponse } from "next/server";
import { attemptLogin, getLastDevOtp } from "@/server/vault/auth";
import { isDevAuth } from "@/server/vault/config";
import { flushStore, primeStore } from "@/server/vault/store";

export const dynamic = "force-dynamic";

/**
 * POST /api/vault/auth/login — password step.
 * On success an OTP is issued (emailed in production; returned as
 * devCode ONLY when VAULT_AUTH_MODE=dev).
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || !password) {
    return NextResponse.json({ ok: false, error: "MISSING_FIELDS" }, { status: 400 });
  }

  await primeStore();
  const result = attemptLogin(email, password);
  if (!result.ok) {
    const status = result.error === "LOCKED" ? 429 : 401;
    return NextResponse.json({ ok: false, error: result.error }, { status });
  }

  // Dev-mode convenience: surface the code so the isolated flow is testable
  // without a mail provider. Never active unless explicitly configured.
  await flushStore();
  const devCode = isDevAuth() ? getLastDevOtp() : undefined;
  return NextResponse.json({ ok: true, otpRequired: true, ...(devCode ? { devCode } : {}) });
}
