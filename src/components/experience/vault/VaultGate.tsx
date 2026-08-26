"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Mark } from "@/components/ui/Mark";
import { useReducedMotion } from "@/motion/useReducedMotion";

const STEPS = ["SURFACE — LEFT BEHIND", "ACCESS — RESTRICTED", "THE VAULT"];
const SEEN_KEY = "anirx-vault";

/**
 * THE VAULT GATE.
 * The staged surface→restriction→door sequence (unchanged language),
 * then the real threshold: owner password → server-issued email OTP.
 * No client-side pretending — the session is minted on the server.
 */
export function VaultGate() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [step, setStep] = useState(STEPS.length);
  const [phase, setPhase] = useState<"password" | "otp">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  /* decide whether the transition plays (once per session) */
  useEffect(() => {
    if (reduced) return;
    try {
      if (window.sessionStorage.getItem(SEEN_KEY) !== "1") {
        const id = window.requestAnimationFrame(() => setStep(0));
        return () => window.cancelAnimationFrame(id);
      }
    } catch {
      /* session-only */
    }
  }, [reduced]);

  /* remember that the transition has been seen */
  useEffect(() => {
    if (step < STEPS.length) return;
    try {
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* session-only */
    }
  }, [step]);

  function advance() {
    setStep((s) => {
      if (s >= STEPS.length) return s;
      return s + 1;
    });
  }

  async function submitPassword(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/vault/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error === "LOCKED" ? "LOCKED — WAIT" : "REJECTED");
        return;
      }
      if (json.devCode) setDevCode(json.devCode);
      setPhase("otp");
    } catch {
      setError("SYSTEM UNREACHABLE");
    } finally {
      setBusy(false);
    }
  }

  async function submitOtp(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/vault/auth/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError("INVALID CODE");
        return;
      }
      router.replace("/vault/today");
      router.refresh();
    } catch {
      setError("SYSTEM UNREACHABLE");
    } finally {
      setBusy(false);
    }
  }

  /* auto-fill helper in dev mode */
  function applyDevCode() {
    if (devCode) setCode(devCode);
  }

  const done = step >= STEPS.length;

  return (
    <div className="vn-root flex min-h-svh flex-col items-center justify-center px-[var(--spacing-gutter)] text-center">
      {!done ? (
        <button
          type="button"
          onClick={advance}
          className="flex flex-col items-center gap-8"
          aria-label="Skip transition"
        >
          <Mark size={40} />
          <span
            key={step}
            className="font-mono text-[11px] tracking-[0.45em] text-[#a09a90] [animation:vault-step_1s_var(--ease-luxe)_both]"
            style={{ animationDelay: `${step * 1.05}s` }}
            onAnimationEnd={advance}
          >
            {STEPS[step]}
            <style>{`@keyframes vault-step { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }`}</style>
          </span>
        </button>
      ) : (
        <div className="flex w-full max-w-[400px] flex-col items-center">
          <Mark size={44} />
          <p className="mt-10 font-mono text-[10px] tracking-[0.35em] text-[#c7566f]">ACCESS — RESTRICTED</p>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight md:text-5xl">THE VAULT</h1>
          <p className="mt-5 max-w-[42ch] font-edit text-base italic leading-relaxed text-[#8e8a80]">
            The door knows its keeper.
          </p>

          {/* skip intro for reduced motion / no-JS visitors lands here directly */}

          {phase === "password" && (
            <form onSubmit={submitPassword} className="mt-10 flex w-full flex-col gap-3">
              <label className="sr-only" htmlFor="vault-email">Email</label>
              <input
                id="vault-email"
                type="email"
                required
                autoComplete="username"
                placeholder="KEEPER EMAIL"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="vn-input"
              />
              <label className="sr-only" htmlFor="vault-password">Password</label>
              <input
                id="vault-password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="PASSWORD"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="vn-input"
              />
              {error && (
                <p role="alert" className="font-mono text-[10px] tracking-[0.3em] text-[#c7566f]">{error}</p>
              )}
              <button type="submit" disabled={busy} className="vn-btn vn-btn--primary mt-2 w-full">
                {busy ? "VERIFYING…" : "REQUEST ACCESS"}
              </button>
            </form>
          )}

          {phase === "otp" && (
            <form onSubmit={submitOtp} className="mt-10 flex w-full flex-col gap-3">
              <p className="vn-label text-left">OTP SENT TO KEEPER CHANNEL{devCode ? " — DEV MODE" : ""}</p>
              <label className="sr-only" htmlFor="vault-code">One-time code</label>
              <input
                id="vault-code"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                required
                autoComplete="one-time-code"
                placeholder="6-DIGIT CODE"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                className="vn-input text-center text-lg tracking-[0.6em]"
              />
              {devCode && (
                <button
                  type="button"
                  onClick={applyDevCode}
                  className="border border-dashed border-[#69d5d8]/40 px-3 py-2 font-mono text-[9px] tracking-[0.25em] text-[#69d5d8]"
                >
                  DEV CODE: {devCode} — TAP TO FILL
                </button>
              )}
              {error && (
                <p role="alert" className="font-mono text-[10px] tracking-[0.3em] text-[#c7566f]">{error}</p>
              )}
              <button type="submit" disabled={busy} className="vn-btn vn-btn--primary mt-2 w-full">
                {busy ? "OPENING…" : "OPEN THE VAULT"}
              </button>
            </form>
          )}

          <Link
            href="/"
            className="mt-12 border-b border-[#8b2940] pb-1 font-mono text-[10px] tracking-[0.3em] text-[#c7566f] transition-colors hover:text-[#f0ece5]"
          >
            ← BACK TO THE SURFACE
          </Link>

          <p className="ui-meta mt-16 font-mono text-[9px] tracking-[0.28em] text-[#403e38]">
            ANIERA — THE PRIVATE SYSTEM
          </p>
        </div>
      )}
    </div>
  );
}
