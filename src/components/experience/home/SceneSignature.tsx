"use client";

import { useEffect, useRef } from "react";
import { identity } from "@/content/identity";
import { gsap } from "@/motion/gsap";
import { useReducedMotion } from "@/motion/useReducedMotion";

/**
 * CH·08 — ANIRX.
 *
 * The end title. Hollow letters fill as the film runs out,
 * the name signs beneath, one closing line, and then the
 * small print of a real website.
 */
export function SceneSignature() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(section);

      /* hollow → filled, scrubbed by scroll */
      gsap.fromTo(
        q("[data-sig-fill]"),
        { autoAlpha: 0 },
        {
          autoAlpha: 1,
          ease: "none",
          scrollTrigger: {
            trigger: q("[data-sig-word]"),
            start: "top 82%",
            end: "top 30%",
            scrub: 0.6,
          },
        },
      );
      gsap.to(q("[data-sig-hollow]"), {
        autoAlpha: 0,
        ease: "none",
        scrollTrigger: {
          trigger: q("[data-sig-word]"),
          start: "top 70%",
          end: "top 30%",
          scrub: 0.6,
        },
      });

      /* the sign-off follows once the word has filled */
      const rest = q("[data-sig-reveal]");
      gsap.set(rest, { autoAlpha: 0, y: 16 });
      gsap.to(rest, {
        autoAlpha: 1,
        y: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: {
          trigger: q("[data-sig-word]"),
          start: "top 42%",
          toggleActions: "play none none reverse",
        },
      });
    }, section);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      id="anirx-signature"
      aria-label="ANIRX — the signature"
      className="relative border-t border-line"
    >
      <div className="flex min-h-[88svh] flex-col items-center justify-center px-[var(--spacing-gutter)] pb-16 pt-20 text-center">
        <div data-sig-word className="relative">
          {/* filled layer — owns the layout */}
          <span
            data-sig-fill
            aria-hidden
            className="block font-display text-[clamp(3rem,12.5vw,15rem)] font-extrabold leading-none tracking-tight text-ink"
          >
            ANIRX<span className="text-accent-hi">.IN</span>
          </span>
          {/* hollow layer — the state before the fill */}
          <span
            data-sig-hollow
            aria-hidden
            className="u-hollow absolute inset-0 block font-display text-[clamp(3rem,12.5vw,15rem)] font-extrabold leading-none tracking-tight"
          >
            ANIRX
          </span>
        </div>

        <p data-sig-reveal className="mt-10 font-mono text-[11px] tracking-[0.5em] text-ink-dim">
          {identity.fullName}
        </p>
        <p data-sig-reveal className="mt-4 max-w-[34ch] font-edit text-lg italic leading-snug text-ink-faint md:text-xl">
          Too curious to stay in one lane — so the lanes keep multiplying.
        </p>
      </div>

      {/* small print */}
      <footer className="border-t border-line px-[var(--spacing-gutter)] py-6">
        <div className="ui-meta flex flex-wrap items-center justify-between gap-x-8 gap-y-2 font-mono text-[9px] tracking-[0.28em] text-ink-faint">
          <span>© {new Date().getFullYear()} ANIRUDH SHARMA</span>
          <span>ANIRX.IN</span>
          <span>FILM · EDIT · CODE · AI · BUILD</span>
        </div>
      </footer>
    </section>
  );
}
