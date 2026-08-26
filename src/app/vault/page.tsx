import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getSession, SESSION_COOKIE } from "@/server/vault/auth";
import { ensureBootstrap } from "@/server/vault/data";
import { primeStore } from "@/server/vault/store";
import { VaultGate } from "@/components/experience/vault/VaultGate";

export const metadata: Metadata = {
  title: "THE VAULT",
  description: "Restricted.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * /vault — the threshold.
 * Keeper already inside → straight into the system.
 * Otherwise → the staged gate with the real password + OTP entry.
 */
export default async function VaultPage() {
  await primeStore();
  ensureBootstrap();
  const store = await cookies();
  const session = getSession(store.get(SESSION_COOKIE)?.value);
  if (session) redirect("/vault/today");
  return <VaultGate />;
}
