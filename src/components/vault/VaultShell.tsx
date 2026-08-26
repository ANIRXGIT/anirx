"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

/**
 * ANIERA SHELL — left rail on desktop, top tabs on mobile.
 * Quiet, technical, dense-but-calm. No fake hacker chrome.
 */

const NAV = [
  { href: "/vault/today", label: "TODAY" },
  { href: "/vault/tasks", label: "TASKS" },
  { href: "/vault/log", label: "LOG" },
  { href: "/vault/goals", label: "GOALS" },
  { href: "/vault/planning", label: "PLANNING" },
  { href: "/vault/health", label: "HEALTH" },
  { href: "/vault/gym", label: "GYM" },
  { href: "/vault/money", label: "MONEY" },
  { href: "/vault/settings", label: "SETTINGS" },
];

export function VaultShell({
  email,
  devMode,
  children,
}: {
  email: string;
  devMode: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    await fetch("/api/vault/auth/logout", { method: "POST" }).catch(() => null);
    router.replace("/vault");
    router.refresh();
  }

  const isActive = (href: string) => pathname === href;

  return (
    <div className="vn-root">
      {/* top strip */}
      <header className="flex items-center justify-between border-b border-[var(--vn-line)] px-4 py-3 md:px-6">
        <div className="flex items-center gap-3">
          <span className="block h-[6px] w-[6px] rotate-45 bg-[var(--vn-accent)] shadow-[0_0_10px_2px_rgb(232_178_60/0.25)]" />
          <span className="font-mono text-[11px] tracking-[0.4em] text-[var(--vn-accent)]">ANIERA</span>
          <span className="hidden font-mono text-[9px] tracking-[0.3em] text-[var(--vn-faint)] sm:inline">
            / THE PRIVATE SYSTEM
          </span>
          {devMode && (
            <span className="border border-dashed border-[#69d5d8]/50 px-2 py-0.5 font-mono text-[8px] tracking-[0.25em] text-[#69d5d8]">
              DEV MODE
            </span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden font-mono text-[9px] tracking-[0.22em] text-[var(--vn-faint)] md:inline">{email}</span>
          <button
            type="button"
            onClick={signOut}
            disabled={signingOut}
            className="border border-[var(--vn-line-strong)] px-3 py-1.5 font-mono text-[9px] tracking-[0.25em] text-[var(--vn-dim)] transition-colors hover:border-[var(--vn-danger)] hover:text-[var(--vn-danger)]"
          >
            {signingOut ? "…" : "SIGN OUT"}
          </button>
        </div>
      </header>

      <div className="flex min-h-[calc(100svh-49px)]">
        {/* desktop rail */}
        <nav aria-label="Vault sections" className="hidden w-[200px] shrink-0 border-r border-[var(--vn-line)] py-5 md:block lg:w-[230px]">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} data-active={isActive(item.href)} className="vn-tab my-0.5 pl-5">
              {item.label}
            </Link>
          ))}
          <p className="mt-10 pl-5 font-mono text-[8px] leading-relaxed tracking-[0.2em] text-[var(--vn-faint)]">
            SEALED SYSTEM
            <br />
            KEEPER ACCESS ONLY
          </p>
        </nav>

        {/* mobile tabs */}
        <nav
          aria-label="Vault sections"
          className="fixed inset-x-0 bottom-0 z-20 flex overflow-x-auto border-t border-[var(--vn-line)] bg-black/90 backdrop-blur-md md:hidden"
        >
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              data-active={isActive(item.href)}
              className={`shrink-0 px-3 py-3 font-mono text-[9px] tracking-[0.18em] ${
                isActive(item.href) ? "text-[var(--vn-accent)]" : "text-[var(--vn-faint)]"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* content */}
        <main className="min-w-0 flex-1 px-4 pb-24 pt-6 md:px-8 md:pb-10">{children}</main>
      </div>
    </div>
  );
}
