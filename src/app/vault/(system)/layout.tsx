import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSession, SESSION_COOKIE } from "@/server/vault/auth";
import { ensureBootstrap } from "@/server/vault/data";
import { isDevAuth } from "@/server/vault/config";
import { primeStore } from "@/server/vault/store";
import { VaultShell } from "@/components/vault/VaultShell";

/**
 * THE PRIVATE SYSTEM LAYOUT — the authorization boundary.
 * Every /vault/* subroute renders through here; no valid server-side
 * session means a redirect to the gate. Data is never rendered into
 * public HTML because these pages are dynamic and session-gated.
 */
export default async function SystemLayout({ children }: { children: React.ReactNode }) {
  await primeStore();
  ensureBootstrap();
  const store = await cookies();
  const session = getSession(store.get(SESSION_COOKIE)?.value);
  if (!session) redirect("/vault");

  return (
    <VaultShell
      email={session.email}
      devMode={isDevAuth()}
    >
      {children}
    </VaultShell>
  );
}
