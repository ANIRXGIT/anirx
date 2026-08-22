"use client";

import { useEffect, useRef } from "react";
import { candid, facts, publicNow } from "@/content/identity";
import { gsap } from "@/motion/gsap";
import { useReducedMotion } from "@/motion/useReducedMotion";
import { MediaSlot } from "@/components/ui/MediaSlot";
import { ChapterPlate } from "./ChapterPlate";

const TRAITS = [
  "Films taught me rhythm.",
  "Code gave me scale.",
  "Curiosity refuses to pick one.",
];

/**
 * CH·02 — WHO'S ANI.
 *
 * An editorial dossier: the person in short statements on the left,
 * a ruled ledger of verified facts on the right, and the state of
 * RIGHT NOW along the bottom. No biography, no resume — the shape
 * of a person, readable in thirty seconds.
 */
export function SceneIdentity() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(section);

      /* heading rises out of its mask */
      gsap.fromTo(
        q("[data-id-heading]"),
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: section, start: "top 70%", toggleActions: "play none none reverse" },
        },
      );

      /* everything else staggers in */
      const items = q("[data-id-reveal]");
      gsap.set(items, { autoAlpha: 0, y: 24 });
      gsap.to(items, {
        autoAlpha: 1,
        y: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.07,
        scrollTrigger: { trigger: q("[data-id-body]"), start: "top 74%", toggleActions: "play none none reverse" },
      });

      /* ledger rows draw their rule */
      section.querySelectorAll<HTMLElement>("[data-id-row]").forEach((row) => {
        const rule = row.querySelector<HTMLElement>("[data-id-rule]");
        if (!rule) return;
        gsap.fromTo(
          rule,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.9,
            ease: "power2.inOut",
            scrollTrigger: { trigger: row, start: "top 86%", toggleActions: "play none none reverse" },
          },
        );
      });
    }, section);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={sectionRef} id="whos-ani" aria-label="Who is Anirudh" className="relative border-t border-line">
      <div className="px-[var(--spacing-gutter)] py-24 md:py-32">
        <ChapterPlate chapter="02" label="WHO'S ANI" />

        <div data-id-mask className="mt-10 overflow-hidden">
          <h2
            data-id-heading
            className="font-display text-[clamp(2.6rem,7vw,5.5rem)] font-extrabold leading-[0.95] tracking-tight text-ink"
          >
            THE PERSON,
            <br />
            <span className="u-hollow">IN SHORT.</span>
          </h2>
        </div>

        <div data-id-body className="mt-16 grid grid-cols-1 gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          {/* LEFT — the person */}
          <div className="flex flex-col gap-10">
            <ul className="flex flex-col gap-4">
              {TRAITS.map((t) => (
                <li key={t} data-id-reveal className="flex items-baseline gap-4">
                  <span aria-hidden className="h-px w-8 shrink-0 translate-y-[-4px] bg-accent-hi" />
                  <span className="font-edit text-xl italic leading-snug text-ink md:text-2xl">{t}</span>
                </li>
              ))}
            </ul>

            {/* the candid — a real moment when it exists; until then, a lit stage */}
            <figure data-id-reveal className="relative">
              <MediaSlot
                asset={candid}
                sizes="(max-width: 1024px) 90vw, 38vw"
                className="aspect-[4/3]"
              />
              <figcaption className="ui-meta mt-3 font-mono text-[9px] tracking-[0.35em] text-ink-faint">
                THE HUMAN BEHIND THE WORK
              </figcaption>
            </figure>
          </div>

          {/* RIGHT — the ledger */}
          <dl className="flex flex-col">
            {facts.map((f) => (
              <div
                key={f.id}
                data-id-row
                data-id-reveal
                className="group relative flex flex-col gap-1 py-5 transition-colors sm:flex-row sm:items-baseline sm:gap-8"
              >
                <span data-id-rule aria-hidden className="absolute inset-x-0 top-0 h-px origin-left bg-line" />
                <span className="font-mono text-[10px] tracking-[0.3em] text-accent-hi opacity-80 transition-opacity group-hover:opacity-100 sm:w-12">
                  {f.index}
                </span>
                <dt className="font-mono text-[10px] tracking-[0.35em] text-ink-faint sm:w-44">{f.key}</dt>
                <dd className="font-display text-lg font-bold tracking-tight text-ink transition-transform duration-500 [transition-timing-function:var(--ease-luxe)] group-hover:translate-x-2 md:text-xl">
                  {f.value}
                </dd>
              </div>
            ))}

            {/* RIGHT NOW strip */}
            <div data-id-reveal className="mt-12 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-8 md:grid-cols-4">
              {publicNow.map((n) => (
                <div key={n.id} className="flex flex-col gap-1.5">
                  <span className="font-mono text-[9px] tracking-[0.35em] text-ink-faint">{n.label}</span>
                  <span className="font-mono text-[11px] tracking-[0.18em] text-ink-dim">{n.value}</span>
                </div>
              ))}
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
