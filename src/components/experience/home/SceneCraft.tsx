"use client";

import { useEffect, useRef } from "react";
import { crafts } from "@/content/craft";
import { gsap } from "@/motion/gsap";
import { useReducedMotion } from "@/motion/useReducedMotion";
import { ChapterPlate } from "./ChapterPlate";

const TONE_VAR: Record<string, string> = {
  accent: "var(--tone-accent)",
  tech: "var(--tone-tech)",
  data: "var(--tone-data)",
  ember: "var(--tone-ember)",
  gold: "var(--tone-gold)",
};

/**
 * CH·05 — WHAT I DO.
 *
 * The range, as a quiet numbered index. Not a sales section —
 * the point is the spread, not the pitch.
 */
export function SceneCraft() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.selector(section)("[data-craft-row]");
      gsap.set(items, { autoAlpha: 0, y: 20 });
      gsap.to(items, {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        ease: "power3.out",
        stagger: 0.06,
        scrollTrigger: {
          trigger: section,
          start: "top 72%",
          toggleActions: "play none none reverse",
        },
      });
    }, section);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={sectionRef} id="what-i-do" aria-label="What I do" className="relative border-t border-line">
      <div className="px-[var(--spacing-gutter)] py-24 md:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <ChapterPlate chapter="05" label="WHAT I DO" />
          <p className="ui-meta font-mono text-[9px] tracking-[0.3em] text-ink-faint">
            THE RANGE — NOT A PITCH
          </p>
        </div>

        <ul className="mt-14 flex flex-col border-t border-line">
          {crafts.map((c) => (
            <li key={c.id} data-craft-row className="group relative">
              <span
                aria-hidden
                className="absolute inset-y-0 left-0 w-[2px] origin-top scale-y-0 transition-transform duration-500 [transition-timing-function:var(--ease-snap)] group-hover:scale-y-100"
                style={{ background: TONE_VAR[c.tone] }}
              />
              <div className="flex flex-col gap-2 border-b border-line py-7 pl-0 transition-[padding] duration-500 [transition-timing-function:var(--ease-luxe)] group-hover:pl-5 sm:flex-row sm:items-baseline sm:gap-8">
                <span className="font-mono text-[10px] tracking-[0.3em] text-accent-hi sm:w-12">{c.index}</span>
                <h3 className="font-display text-2xl font-extrabold tracking-tight text-ink transition-transform duration-500 [transition-timing-function:var(--ease-luxe)] group-hover:translate-x-1 md:text-4xl">
                  {c.label}
                </h3>
                <p className="max-w-[44ch] font-edit text-base italic leading-snug text-ink-dim sm:ml-auto sm:text-right md:text-lg">
                  {c.note}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
