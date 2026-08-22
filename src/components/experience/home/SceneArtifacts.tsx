"use client";

import { useEffect, useRef } from "react";
import { PROJECT_TONE, STATUS_LABEL, projects } from "@/content/projects";
import { gsap } from "@/motion/gsap";
import { useReducedMotion } from "@/motion/useReducedMotion";
import { ChapterPlate } from "./ChapterPlate";
import { Mark } from "@/components/ui/Mark";

/**
 * CH·04 — THINGS I MAKE.
 *
 * Three artifacts, presented as chapters rather than cards:
 * ASTRA — intelligence taking shape.
 * HOSTELMART — commerce being built.
 * ANIRX — the universe this site lives inside.
 *
 * Only verified facts render. Each artifact carries its own
 * derived visual in its own tone.
 */
export function SceneArtifacts() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;

    const ctx = gsap.context(() => {
      section.querySelectorAll<HTMLElement>("[data-art]").forEach((chapter) => {
        const cq = gsap.utils.selector(chapter);
        const items = cq("[data-art-reveal]");
        gsap.set(items, { autoAlpha: 0, y: 28 });
        gsap.to(items, {
          autoAlpha: 1,
          y: 0,
          duration: 0.75,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: chapter, start: "top 68%", toggleActions: "play none none reverse" },
        });

        /* the artifact draws itself in */
        const art = chapter.querySelector<HTMLElement>("[data-art-canvas]");
        if (art) {
          gsap.fromTo(
            art,
            { autoAlpha: 0, scale: 0.965 },
            {
              autoAlpha: 1,
              scale: 1,
              duration: 1,
              ease: "power2.out",
              scrollTrigger: { trigger: chapter, start: "top 62%", toggleActions: "play none none reverse" },
            },
          );
        }
      });
    }, section);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={sectionRef} id="things-i-make" aria-label="The things I make" className="relative border-t border-line">
      {/* chapter entrance */}
      <div className="px-[var(--spacing-gutter)] pb-20 pt-24 md:pt-32">
        <ChapterPlate chapter="04" label="THINGS I MAKE" />
        <div className="mt-10 overflow-hidden">
          <h2 className="font-display text-[clamp(2.6rem,7vw,5.5rem)] font-extrabold leading-[0.95] tracking-tight">
            THE ARTIFACTS.
          </h2>
        </div>
        <p className="mt-6 max-w-[44ch] font-edit text-xl italic leading-snug text-ink-dim md:text-2xl">
          Not side projects. Things that exist because they wouldn&apos;t leave me alone.
        </p>
      </div>

      {projects.map((p, idx) => {
        const flip = idx % 2 === 1;
        const tone = PROJECT_TONE[p.id] ?? "var(--accent-hi)";
        return (
          <article
            key={p.id}
            data-art={p.id}
            data-cine
            aria-label={p.title}
            style={{ ["--art-tone" as string]: tone }}
            className="relative border-t border-line px-[var(--spacing-gutter)] py-16 md:py-24"
          >
            {/* room light */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(70% 55% at ${flip ? "18%" : "82%"} 30%, color-mix(in srgb, ${tone} 11%, transparent), transparent 60%)`,
              }}
            />

            {/* metadata row */}
            <p data-art-reveal className="relative font-mono text-[9px] tracking-[0.45em] text-ink-faint">
              {p.index} &ensp;/&ensp; {p.category} &ensp;/&ensp; {p.year} &ensp;/&ensp;
              <span style={{ color: tone }}>{STATUS_LABEL[p.status]}</span>
            </p>

            <div className={`relative mt-10 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center lg:gap-16`}>
              {/* text side */}
              <div className={flip ? "lg:order-2" : ""}>
                <div className="flex items-start gap-5">
                  <h3
                    data-art-reveal
                    className="art-title font-display font-extrabold leading-[0.92] tracking-tight"
                    style={{ fontSize: `clamp(1.9rem, ${(36 / p.title.length).toFixed(1)}vw, 7rem)` }}
                  >
                    {p.title}
                  </h3>
                  {p.id === "anirx" && (
                    <span data-art-reveal aria-hidden className="mt-4 shrink-0" style={{ color: tone }}>
                      <Mark size={30} />
                    </span>
                  )}
                </div>

                <p data-art-reveal className="mt-5 max-w-[40ch] font-edit text-xl italic leading-snug text-ink-dim md:text-2xl">
                  {p.subtitle}.
                </p>

                {p.description && (
                  <p data-art-reveal className="mt-5 max-w-[52ch] text-sm leading-relaxed text-ink-dim md:text-base">
                    {p.description}
                  </p>
                )}

                {p.role && (
                  <p data-art-reveal className="mt-6 font-mono text-[9px] tracking-[0.3em] text-ink-faint">
                    ROLE — <span className="text-ink-dim">{p.role}</span>
                  </p>
                )}

                {p.technologies && p.technologies.length > 0 && (
                  <ul data-art-reveal className="mt-7 flex flex-wrap gap-2">
                    {p.technologies.map((t) => (
                      <li key={t} className="border border-line px-3 py-1.5 font-mono text-[8px] tracking-[0.22em] text-ink-dim">
                        {t}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* artifact side */}
              <div
                data-art-canvas
                data-cine-scale
                className={`u-plate relative aspect-[4/3] w-full ${flip ? "lg:order-1" : ""}`}
                role="img"
                aria-label={`${p.title} — derived artifact`}
              >
                <ArtifactVisual id={p.id} />
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}

/* ============================================================
   ARTIFACT VISUALS — one honest object per project
   ============================================================ */

function ArtifactVisual({ id }: { id: string }) {
  switch (id) {
    case "astra":
      return <AstraLattice />;
    case "hostelmart":
      return <HostelmartCrates />;
    default:
      return <AnirxPlates />;
  }
}

/** ASTRA — a lattice of nodes, one path lit: intelligence taking shape */
function AstraLattice() {
  const nodes: Array<[number, number]> = [
    [200, 130], [120, 90], [280, 80], [90, 190], [310, 180],
    [160, 240], [250, 250], [200, 40], [60, 130], [340, 120],
  ];
  const edges: Array<[number, number]> = [
    [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 3], [2, 4],
    [1, 8], [2, 9], [0, 7], [8, 3], [9, 4], [5, 6],
  ];
  return (
    <svg viewBox="0 0 400 300" aria-hidden className="absolute inset-0 h-full w-full" fill="none">
      {edges.map(([a, b], i) => (
        <line
          key={i}
          x1={nodes[a][0]}
          y1={nodes[a][1]}
          x2={nodes[b][0]}
          y2={nodes[b][1]}
          stroke={i % 4 === 0 ? "var(--tone-tech)" : "color-mix(in srgb, var(--tone-tech) 34%, transparent)"}
          strokeWidth={i % 4 === 0 ? 1.4 : 0.8}
        >
          {i % 4 === 0 && (
            <animate attributeName="opacity" values="0.25;1;0.25" dur={`${2.4 + i * 0.35}s`} repeatCount="indefinite" />
          )}
        </line>
      ))}
      {nodes.map(([x, y], i) => (
        <rect
          key={i}
          x={x - 2.5}
          y={y - 2.5}
          width="5"
          height="5"
          transform={`rotate(45 ${x} ${y})`}
          fill={i === 0 ? "var(--tone-tech)" : "color-mix(in srgb, var(--tone-tech) 55%, var(--canvas))"}
        />
      ))}
    </svg>
  );
}

/** HOSTELMART — crates stacking into inventory */
function HostelmartCrates() {
  return (
    <svg viewBox="0 0 400 300" aria-hidden className="absolute inset-0 h-full w-full" fill="none">
      {[0, 1, 2].map((level) =>
        [0, 1].map((col) => {
          const x = 96 + col * 108 + level * 14;
          const y = 208 - level * 62;
          return (
            <g key={`${level}-${col}`} opacity={0.9}>
              <path
                d={`M${x} ${y} l54 -14 l38 12 l-54 15 Z`}
                fill="color-mix(in srgb, var(--tone-gold) 14%, transparent)"
                stroke="var(--tone-gold)"
                strokeWidth="1"
              />
              <path d={`M${x} ${y} l0 26 l54 15 l0 -26 Z`} fill="color-mix(in srgb, var(--tone-gold) 7%, transparent)" stroke="var(--tone-gold)" strokeWidth="1" />
              <path d={`M${x + 54} ${y + 15} l38 -12 l0 26 l-38 12 Z`} fill="color-mix(in srgb, var(--tone-gold) 4%, transparent)" stroke="var(--tone-gold)" strokeWidth="0.8" />
              <line x1={x + 18} y1={y + 7} x2={x + 18} y2={y + 32} stroke="color-mix(in srgb, var(--tone-gold) 50%, transparent)" strokeWidth="0.8" />
              <line x1={x + 36} y1={y + 13} x2={x + 36} y2={y + 39} stroke="color-mix(in srgb, var(--tone-gold) 50%, transparent)" strokeWidth="0.8" />
            </g>
          );
        }),
      )}
      <text x="200" y="278" textAnchor="middle" fill="var(--tone-gold)" fontSize="9" letterSpacing="4" fontFamily="var(--font-jbmono)">
        BUILT FOR THE CAMPUS ECONOMY
      </text>
    </svg>
  );
}

/** ANIRX — plates of the universe, flat and layered */
function AnirxPlates() {
  return (
    <div aria-hidden className="absolute inset-0 flex items-center justify-center overflow-hidden">
      <span className="absolute h-[64%] w-[46%] rotate-[8deg] border border-line bg-canvas-2/60" style={{ transform: "translate(-36%, 4%) rotate(8deg)" }} />
      <span className="absolute h-[64%] w-[46%] border border-line bg-canvas-2/80" style={{ transform: "translate(30%, -3%) rotate(-6deg)" }} />
      <span className="relative flex h-[58%] w-[42%] items-center justify-center border border-accent/60 bg-canvas/90 shadow-[var(--lift)]">
        <Mark size={72} />
      </span>
      <span className="absolute bottom-[9%] left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[9px] tracking-[0.35em]" style={{ color: "var(--tone-accent)" }}>
        PUBLIC IDENTITY · PRIVATE OS
      </span>
    </div>
  );
}
