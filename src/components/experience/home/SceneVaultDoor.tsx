"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/motion/gsap";
import { useReducedMotion } from "@/motion/useReducedMotion";
import { Mark } from "@/components/ui/Mark";

/**
 * CH·07 — THE VAULT.
 *
 * The doorway to the private world. It does not belong to the
 * public site's language: near-black, sealed, quiet. No auth
 * yet — the door is real architecture waiting for a real lock.
 *
 * The REQUEST ENTRY control is never hidden by animation — it is
 * the one interactive element here, so it stays visible and
 * clickable in every state (JS on/off, Lenis jumps, stale
 * triggers). Only the surrounding copy animates, and it does so
 * with a fail-safe pattern: nothing is pre-hidden; the reveal
 * runs once on entry and clears its inline styles afterwards.
 */
export function SceneVaultDoor() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(section);
      const st = ScrollTrigger.create({
        trigger: section,
        start: "top 70%",
        once: true,
        onEnter: () => {
          /* animate FROM hidden — nothing is ever left hidden */
          gsap.fromTo(
            q("[data-vault-reveal]"),
            { autoAlpha: 0, y: 22 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.7,
              ease: "power3.out",
              stagger: 0.09,
              clearProps: "all",
            },
          );
          gsap.fromTo(
            q("[data-vault-ring]"),
            { "--seal": "0%" } as never,
            { "--seal": "100%", duration: 1.4, ease: "power2.inOut", clearProps: "all" },
          );
        },
      });
      return () => st.kill();
    }, section);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      id="the-vault"
      aria-label="The Vault — restricted"
      className="relative overflow-hidden border-t border-line bg-black"
    >
      {/* a faint maroon breath at the base */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%]"
        style={{ background: "radial-gradient(60% 100% at 50% 115%, rgb(139 41 64 / 0.22), transparent 70%)" }}
      />

      <div className="relative flex min-h-[92svh] flex-col items-center justify-center px-[var(--spacing-gutter)] py-28 text-center">
        <p data-vault-reveal className="font-mono text-[9px] tracking-[0.5em] text-ink-faint">
          SURFACE — LEFT BEHIND
        </p>

        {/* the seal */}
        <span data-vault-reveal data-vault-ring aria-hidden className="relative mt-10 flex h-28 w-28 items-center justify-center">
          <span
            className="absolute inset-0 rounded-full border border-dashed border-accent/60"
            style={{ maskImage: `conic-gradient(from -90deg, black var(--seal, 100%), transparent 0)`, WebkitMaskImage: `conic-gradient(from -90deg, black var(--seal, 100%), transparent 0)` }}
          />
          <Mark size={44} />
        </span>

        <h2 data-vault-reveal className="mt-10 font-display text-[clamp(2.6rem,7vw,6rem)] font-extrabold leading-none tracking-tight text-ink">
          THE VAULT
        </h2>

        <p data-vault-reveal className="mt-6 max-w-[42ch] font-edit text-lg italic leading-relaxed text-ink-dim md:text-xl">
          Some things aren&apos;t for everyone.
        </p>

        <div data-vault-reveal className="mt-10 border border-accent/50 px-7 py-4">
          <p className="font-mono text-[10px] leading-relaxed tracking-[0.25em] text-ink-dim">
            SEALED.
            <br />
            <span className="text-ink-faint">THE DOOR KNOWS ITS KEEPER.</span>
          </p>
        </div>

        {/* the entry — always visible, always clickable, never animated */}
        <Link
          href="/vault"
          className="group relative mt-12 flex items-center gap-4 font-mono text-[11px] tracking-[0.4em] text-accent-hi transition-colors hover:text-ink"
        >
          <span aria-hidden className="block h-px w-8 bg-current transition-all duration-500 [transition-timing-function:var(--ease-luxe)] group-hover:w-14" />
          REQUEST ENTRY
        </Link>
      </div>
    </section>
  );
}
