"use client";

import { useEffect, useRef, useState } from "react";
import { TONE_VAR, worlds } from "@/content/worlds";
import type { World } from "@/content/types";
import { gsap } from "@/motion/gsap";
import { useReducedMotion } from "@/motion/useReducedMotion";
import { ChapterPlate } from "./ChapterPlate";
import { Mark } from "@/components/ui/Mark";

/**
 * CH·03 — THE WORLDS.
 *
 * One room, seven sides of one person. The stage does not morph
 * through abstract poses — it swaps between real objects:
 * a cinema frame, an edit timeline, this repository's own code,
 * the ASTRA identity, the HOSTELMART blueprint, the ANIRX mark,
 * the energy of sport.
 *
 * Desktop (motion OK): the room pins and scroll walks you through
 * the worlds; the index is clickable at any time. Reduced motion /
 * mobile / no-JS: the same panels stack vertically, fully readable.
 */
export function SceneWorlds() {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || reduced) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const st = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            const idx = Math.min(worlds.length - 1, Math.floor(self.progress * worlds.length));
            setActive((prev) => (prev === idx ? prev : idx));
          },
        },
      });
      return () => st.kill();
    });
    return () => mm.revert();
  }, [reduced]);

  /** Jump the scroll to a world's band (desktop pin) — plain anchor math. */
  const jumpTo = (i: number) => {
    const track = trackRef.current;
    if (!track || window.innerWidth < 1024 || reduced) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const band = track.offsetHeight / worlds.length;
    window.scrollTo({ top: top + band * i + band * 0.35, behavior: "smooth" });
  };

  return (
    <section id="the-worlds" aria-label="The worlds" className="relative border-t border-line">
      {/* ── DESKTOP — one pinned room, seven contents ─────────────────── */}
      <div ref={trackRef} className="relative hidden lg:block" style={{ height: `${worlds.length * 64}svh` }}>
        <div className="sticky top-0 flex h-svh overflow-hidden px-[var(--spacing-gutter)] py-20">
          <div className="grid w-full grid-cols-[240px_1fr] gap-12 xl:grid-cols-[280px_1fr]">
            {/* the index */}
            <div className="flex flex-col justify-center gap-1">
              <ChapterPlate chapter="03" label="THE WORLDS" className="mb-8" />
              <ul role="list" className="flex flex-col" aria-label="Worlds index">
                {worlds.map((w, i) => {
                  const isActive = i === active;
                  return (
                    <li key={w.id}>
                      <button
                        type="button"
                        onClick={() => jumpTo(i)}
                        aria-current={isActive ? "true" : undefined}
                        className="group flex w-full items-baseline gap-3 py-2 text-left"
                      >
                        <span
                          aria-hidden
                          className={`h-px transition-all duration-500 [transition-timing-function:var(--ease-luxe)] ${
                            isActive ? "w-8" : "w-3 group-hover:w-6"
                          }`}
                          style={{ background: isActive ? TONE_VAR[w.id] : "var(--ink-faint)" }}
                        />
                        <span
                          className="font-mono text-[9px] tracking-[0.25em] transition-colors duration-300"
                          style={{ color: isActive ? TONE_VAR[w.id] : "var(--ink-faint)" }}
                        >
                          {w.index}
                        </span>
                        <span
                          className={`font-display text-lg font-bold tracking-tight transition-all duration-500 [transition-timing-function:var(--ease-luxe)] ${
                            isActive ? "translate-x-1 text-ink" : "text-ink-faint group-hover:text-ink-dim"
                          }`}
                        >
                          {w.word}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* the room */}
            <div className="relative min-h-0" aria-live="polite">
              {worlds.map((w, i) => (
                <div
                  key={w.id}
                  data-active={i === active}
                  className="world-room"
                  aria-hidden={i !== active}
                >
                  <WorldStage world={w} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── MOBILE / REDUCED — the same panels, stacked ────────────────── */}
      <div className="flex flex-col px-[var(--spacing-gutter)] pb-10 pt-20 lg:hidden">
        <ChapterPlate chapter="03" label="THE WORLDS" className="mb-12" />
        <h2 className="mb-14 font-display text-[clamp(2.4rem,11vw,4rem)] font-extrabold leading-[0.95] tracking-tight">
          SEVEN LANES.
          <br />
          <span className="u-hollow">ONE PERSON.</span>
        </h2>
        <div className="flex flex-col gap-16">
          {worlds.map((w) => (
            <article key={w.id} className="flex flex-col gap-5">
              <header className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
                <h3 className="font-display text-2xl font-extrabold tracking-tight" style={{ color: TONE_VAR[w.id] }}>
                  {w.word}
                </h3>
                <span className="font-mono text-[9px] tracking-[0.3em] text-ink-faint">{w.tag}</span>
              </header>
              <p className="font-edit text-lg italic leading-snug text-ink-dim">{w.note}</p>
              <div className="relative aspect-[4/3] w-full overflow-hidden border border-line">
                <WorldCanvas world={w} compact />
              </div>
              <p className="font-mono text-[9px] tracking-[0.3em]" style={{ color: TONE_VAR[w.id] }}>
                {w.status}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   WORLD STAGE — desktop room: shared furniture + real object
   ============================================================ */

function WorldStage({ world }: { world: World }) {
  return (
    <div data-world={world.id} className="absolute inset-0">
      {/* tone atmosphere */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(75% 60% at ${world.id === "sport" ? "80%" : "30%"} 40%, color-mix(in srgb, ${TONE_VAR[world.id]} 13%, transparent), transparent 62%)`,
        }}
      />

      <WorldCanvas world={world} />

      {/* shared furniture: word, note, tag, status */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[6%] flex items-end justify-between gap-8 px-[4%]">
        <div className="max-w-[60%]">
          <p className="font-display text-[clamp(2.6rem,4.6vw,5rem)] font-extrabold leading-none tracking-tight text-ink">
            {world.word}
          </p>
          <p className="mt-3 font-edit text-xl italic leading-snug text-ink-dim">{world.note}</p>
        </div>
        <div className="text-right">
          <p className="font-mono text-[9px] tracking-[0.3em] text-ink-faint">{world.tag}</p>
          <p className="mt-1.5 font-mono text-[10px] tracking-[0.25em]" style={{ color: TONE_VAR[world.id] }}>
            {world.status}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   WORLD CANVAS — the real object each world owns
   ============================================================ */

function WorldCanvas({ world, compact = false }: { world: World; compact?: boolean }) {
  switch (world.id) {
    case "film":
      return <FilmFrame />;
    case "edit":
      return <EditTimeline />;
    case "code":
      return <CodeFragment />;
    case "ai":
      return <AstraPlate />;
    case "build":
      return <HostelmartBlueprint />;
    case "create":
      return <CreateArtifact compact={compact} />;
    case "sport":
      return <SportEnergy />;
  }
}

/* FILM — a cinema frame: letterbox, corner marks, one moving light */
function FilmFrame() {
  return (
    <div aria-hidden className="absolute inset-0">
      {/* letterbox */}
      <span className="absolute inset-x-0 top-0 h-[14%] bg-black" />
      <span className="absolute inset-x-0 bottom-0 h-[14%] bg-black" />
      {/* the frame */}
      <span className="absolute inset-x-[6%] inset-y-[14%] border border-line/80" />
      {/* corner marks */}
      {["left-[4%] top-[12%] border-l border-t", "right-[4%] top-[12%] border-r border-t", "bottom-[12%] left-[4%] border-b border-l", "bottom-[12%] right-[4%] border-b border-r"].map(
        (pos) => (
          <span key={pos} aria-hidden className={`absolute h-5 w-5 border-accent-hi/70 ${pos}`} />
        ),
      )}
      {/* the traveling key light */}
      <span className="world-shaft" />
      {/* a horizon — the frame is a place, not a void */}
      <span
        className="absolute inset-x-[6%] top-[62%] h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, color-mix(in srgb, var(--tone-accent) 55%, transparent) 30%, color-mix(in srgb, var(--tone-accent) 55%, transparent) 70%, transparent)",
        }}
      />
      <span
        className="absolute inset-x-[6%] top-[38%] bottom-[38%]"
        style={{
          background:
            "radial-gradient(60% 100% at 50% 100%, color-mix(in srgb, var(--tone-accent) 14%, transparent), transparent 70%)",
        }}
      />
    </div>
  );
}

/* EDIT — the actual instrument: tracks, clips, a running playhead */
function EditTimeline() {
  const tracks: Array<Array<[number, number]>> = [
    [[4, 26], [30, 22], [56, 38]],
    [[8, 34], [46, 50]],
    [[4, 18], [26, 44], [74, 20]],
  ];
  return (
    <div aria-hidden className="absolute inset-0 flex flex-col justify-center gap-6 px-[8%]">
      {/* ruler */}
      <div className="relative h-3 border-b border-line/70">
        {Array.from({ length: 13 }).map((_, i) => (
          <span key={i} className="absolute bottom-0 h-1.5 w-px bg-line/70" style={{ left: `${i * 8 + 4}%` }} />
        ))}
      </div>
      {/* tracks */}
      {tracks.map((clips, t) => (
        <div key={t} className="relative flex h-10 items-stretch border border-line/60 bg-canvas-2/40">
          {clips.map(([left, width], c) => (
            <span
              key={c}
              className="absolute inset-y-[3px]"
              style={{
                left: `${left}%`,
                width: `${width}%`,
                background: `color-mix(in srgb, var(--tone-data) ${t === 1 ? 22 : 12}%, transparent)`,
                borderColor: "color-mix(in srgb, var(--tone-data) 45%, transparent)",
                borderWidth: 1,
                borderLeftWidth: c === 0 ? 3 : 1,
              }}
            >
              {t === 1 && (
                <span className="absolute inset-y-0 left-1 flex items-center font-mono text-[7px] tracking-[0.2em] text-tone-data opacity-70" style={{ color: "var(--tone-data)" }}>
                  V1
                </span>
              )}
            </span>
          ))}
        </div>
      ))}
      {/* the playhead */}
      <span
        className="absolute bottom-[10%] top-[12%] w-px bg-ink/80 [animation:edit-playhead_7s_linear_infinite]"
        style={{ boxShadow: "0 0 12px 1px rgb(240 236 229 / 0.25)" }}
      >
        <span className="absolute -left-[5px] top-0 block h-2.5 w-2.5 bg-ink [clip-path:polygon(0_0,100%_0,50%_100%)]" />
      </span>
      <p className="font-mono text-[9px] tracking-[0.3em] text-tone-data" style={{ color: "var(--tone-data)" }}>
        RHYTHM · PACING · RESTRAINT
      </p>
    </div>
  );
}

/* CODE — a real fragment of this repository */
function CodeFragment() {
  return (
    <div aria-hidden className="absolute inset-0 flex items-center justify-center p-[7%]">
      <div className="w-full max-w-[520px] border border-line bg-canvas/70 backdrop-blur-sm">
        <div className="flex items-center justify-between border-b border-line px-4 py-2">
          <span className="font-mono text-[8px] tracking-[0.3em] text-ink-faint">SRC/MOTION/GSAP.TS</span>
          <span className="font-mono text-[8px] tracking-[0.3em]" style={{ color: "var(--tone-tech)" }}>
            THIS REPOSITORY
          </span>
        </div>
        <pre className="overflow-hidden p-4 font-mono text-[clamp(8px,0.85vw,11px)] leading-[1.9]">
          <code>
            <span className="text-ink-faint">{"import"}</span>
            {" gsap "}
            <span className="text-ink-faint">from</span>
            <span style={{ color: "var(--tone-gold)" }}>{' "gsap"'}</span>;
            {"\n"}
            <span className="text-ink-faint">{"import"}</span>
            {" { ScrollTrigger } "}
            <span className="text-ink-faint">{"from"}</span>
            <span style={{ color: "var(--tone-gold)" }}>{" \"gsap/ScrollTrigger\"" }</span>;
            {"\n\n"}
            {"gsap."}
            <span style={{ color: "var(--tone-tech)" }}>{"registerPlugin"}</span>
            {"(ScrollTrigger);\n\n"}
            <span className="text-ink-faint">{"export"}</span>
            {" { gsap, ScrollTrigger };"}
            <span className="ml-1 inline-block h-[1em] w-[0.55em] translate-y-[0.15em] bg-ink [animation:code-blink_1.1s_steps(1)_infinite]" />
          </code>
        </pre>
      </div>
    </div>
  );
}

/* AI — the ASTRA identity: a system coming online */
function AstraPlate() {
  return (
    <div aria-hidden className="absolute inset-0 flex flex-col items-center justify-center gap-8">
      {/* orbital ring with one satellite */}
      <span className="relative block h-[min(34vh,220px)] w-[min(34vh,220px)] rounded-full border border-line">
        <span className="absolute inset-[14%] rounded-full border border-line/60" />
        <span
          className="absolute inset-0 [animation:sport-orbit_9s_linear_infinite]"
          style={{ transformOrigin: "center" }}
        >
          <span
            className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ background: "var(--tone-tech)", boxShadow: "0 0 12px 2px color-mix(in srgb, var(--tone-tech) 60%, transparent)" }}
          />
        </span>
        <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45" style={{ background: "var(--tone-tech)" }} />
      </span>
      <p className="font-display text-[clamp(1.6rem,2.6vw,2.6rem)] font-extrabold tracking-[0.28em]" style={{ color: "var(--tone-tech)" }}>
        {"ASTRA".split("").map((ch, i) => (
          <span key={i} data-letter style={{ ["--d" as string]: i }}>
            {ch}
          </span>
        ))}
      </p>
      <p className="font-mono text-[9px] tracking-[0.35em] text-ink-dim">A PERSONAL AI ASSISTANT</p>
    </div>
  );
}

/* BUILD — HOSTELMART: the blueprint of something being built */
function HostelmartBlueprint() {
  return (
    <div aria-hidden className="absolute inset-0">
      {/* drafting grid */}
      <span
        className="absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            "linear-gradient(rgb(232 178 60 / 0.07) 1px, transparent 1px), linear-gradient(90deg, rgb(232 178 60 / 0.07) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />
      <svg viewBox="0 0 400 260" className="absolute inset-0 h-full w-full" fill="none" preserveAspectRatio="xMidYMid meet">
        {/* isometric shelves drawing themselves */}
        {[0, 1].map((row) => (
          <g key={row} transform={`translate(${60 + row * 90}, ${150 - row * 52})`}>
            <path
              d="M0 40 L120 40 L160 18 L40 18 Z M0 40 L0 78 L40 56 L40 18 M120 40 L120 78 L160 56 L160 18 M40 56 L120 56 L160 34 M40 56 L40 94 L120 94 L120 56 M0 78 L40 94 M120 78 L160 94 L160 56 M120 78 L120 94"
              stroke="var(--tone-gold)"
              strokeWidth="1.2"
              strokeDasharray="420"
              style={{ animation: `build-draw 3.2s var(--ease-luxe) ${row * 0.5}s infinite alternate` }}
              opacity="0.85"
            />
          </g>
        ))}
        <text x="200" y="238" textAnchor="middle" fill="var(--tone-gold)" fontSize="9" letterSpacing="4" fontFamily="var(--font-jbmono)">
          COMMERCE FOR HOSTEL LIFE
        </text>
      </svg>
    </div>
  );
}

/* CREATE — the act itself: the ANIRX mark on the cutting table */
function CreateArtifact({ compact = false }: { compact?: boolean }) {
  return (
    <div aria-hidden className="absolute inset-0 flex items-center justify-center">
      {/* crop marks */}
      {["left-[8%] top-[14%]", "right-[8%] top-[14%]", "bottom-[14%] left-[8%]", "bottom-[14%] right-[8%]"].map((pos) => (
        <span key={pos} className={`absolute h-6 w-6 ${pos}`}>
          <span className="absolute left-0 top-1/2 h-px w-full bg-line" />
          <span className="absolute left-1/2 top-0 h-full w-px bg-line" />
        </span>
      ))}
      <div className="relative flex flex-col items-center gap-6">
        <Mark size={compact ? 72 : 96} />
        <p className="font-edit text-xl italic leading-snug text-ink-dim md:text-2xl">The default state.</p>
      </div>
      {/* two fields of colour meeting */}
      <span
        className="absolute bottom-[10%] left-[12%] h-[26%] w-[30%] opacity-30"
        style={{ background: "radial-gradient(closest-side, var(--tone-accent), transparent)", filter: "blur(24px)" }}
      />
      <span
        className="absolute right-[12%] top-[10%] h-[26%] w-[30%] opacity-25"
        style={{ background: "radial-gradient(closest-side, var(--tone-gold), transparent)", filter: "blur(24px)" }}
      />
    </div>
  );
}

/* SPORT — movement: streaks passing, a heartbeat of rings */
function SportEnergy() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      {[18, 42, 66, 84].map((top, i) => (
        <span
          key={top}
          className="absolute h-[2px] w-[26%] [animation:sport-streak_2.6s_var(--ease-luxe)_infinite]"
          style={{
            top: `${top}%`,
            background: "linear-gradient(90deg, transparent, var(--tone-ember), transparent)",
            animationDelay: `${i * 0.7}s`,
            opacity: 0.7,
          }}
        />
      ))}
      {/* pulse rings */}
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        {[0, 1, 2].map((r) => (
          <span
            key={r}
            className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border"
            style={{
              borderColor: "color-mix(in srgb, var(--tone-ember) 55%, transparent)",
              animation: `sport-pulse 2.4s ease-out ${r * 0.8}s infinite`,
            }}
          />
        ))}
        <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: "var(--tone-ember)" }} />
      </span>
      <p className="absolute bottom-[12%] left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[9px] tracking-[0.35em] text-ink-dim">
        FOOTBALL · CRICKET · SWIMMING · CHESS
      </p>
    </div>
  );
}
