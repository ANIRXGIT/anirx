"use client";

import { useEffect, useRef } from "react";
import { site, socials } from "@/content/site";
import { gsap } from "@/motion/gsap";
import { useReducedMotion } from "@/motion/useReducedMotion";
import { ChapterPlate } from "./ChapterPlate";

const BEATS = ["MAKE", "SOMETHING", "WITH ME."];
const VERBS = ["BUILD", "FILM", "EDIT", "CREATE", "FIX", "LAUNCH"];

/**
 * CH·06 — MAKE SOMETHING.
 *
 * The transition from my world to your idea. Three beats arrive
 * as you scroll; the verbs line up; the email is the door.
 */
export function SceneMake() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(section);

      /* each beat rises out of its mask */
      q("[data-make-beat]").forEach((beat) => {
        const inner = beat.querySelector("[data-make-inner]");
        if (!inner) return;
        gsap.fromTo(
          inner,
          { yPercent: 110 },
          {
            yPercent: 0,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: {
              trigger: beat,
              start: "top 82%",
              toggleActions: "play none none reverse",
            },
          },
        );
      });

      /* the supporting cast follows */
      const rest = q("[data-make-reveal]");
      gsap.set(rest, { autoAlpha: 0, y: 18 });
      gsap.to(rest, {
        autoAlpha: 1,
        y: 0,
        duration: 0.65,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: {
          trigger: q("[data-make-contact]"),
          start: "top 78%",
          toggleActions: "play none none reverse",
        },
      });
    }, section);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={sectionRef} id="make-something" aria-label="Make something with me" className="relative border-t border-line">
      <div className="px-[var(--spacing-gutter)] pb-28 pt-24 md:pt-32">
        <ChapterPlate chapter="06" label="MAKE SOMETHING" />

        {/* the three beats */}
        <div className="mt-14 flex flex-col">
          {BEATS.map((beat) => (
            <span key={beat} data-make-beat className="block overflow-hidden">
              <span
                data-make-inner
                className={`block whitespace-nowrap font-display font-extrabold leading-[1.05] tracking-tight ${
                  beat === "WITH ME."
                    ? "u-hollow text-[clamp(2rem,8vw,9rem)]"
                    : "text-ink text-[clamp(2rem,8vw,9rem)]"
                }`}
              >
                {beat}
              </span>
            </span>
          ))}
        </div>

        {/* the invitation */}
        <div data-make-contact className="mt-20 flex flex-col gap-12 md:mt-24">
          <ul data-make-reveal aria-label="What we could make" className="flex flex-wrap gap-x-6 gap-y-2">
            {VERBS.map((v) => (
              <li key={v} className="font-mono text-[10px] tracking-[0.4em] text-ink-faint">
                {v}
              </li>
            ))}
          </ul>

          <a
            data-make-reveal
            href={`mailto:${site.email}`}
            className="group relative w-fit"
          >
            <span className="font-display text-[clamp(1.5rem,4vw,3.4rem)] font-bold tracking-tight text-ink transition-colors duration-500 group-hover:text-accent-hi">
              {site.email}
            </span>
            <span
              aria-hidden
              className="absolute -bottom-2 left-0 h-px w-full origin-left scale-x-100 bg-accent transition-transform duration-500 [transition-timing-function:var(--ease-snap)] group-hover:scale-x-0"
            />
            <span
              aria-hidden
              className="absolute -bottom-2 left-0 h-px w-full origin-right scale-x-0 bg-accent-hi transition-transform duration-500 delay-150 [transition-timing-function:var(--ease-snap)] group-hover:scale-x-100"
            />
          </a>

          <ul data-make-reveal className="flex flex-wrap gap-x-10 gap-y-3" aria-label="Elsewhere">
            {socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group flex items-baseline gap-2 font-mono text-[10px] tracking-[0.35em] text-ink-dim transition-colors hover:text-ink"
                >
                  <span aria-hidden className="h-px w-4 bg-ink-faint transition-all duration-500 [transition-timing-function:var(--ease-luxe)] group-hover:w-7 group-hover:bg-accent-hi" />
                  {s.label.toUpperCase()}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
