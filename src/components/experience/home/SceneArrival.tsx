"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { identity, portrait } from "@/content/identity";
import { worlds } from "@/content/worlds";
import { gsap, ScrollTrigger } from "@/motion/gsap";
import { lenisStore } from "@/motion/lenisStore";
import { useReducedMotion } from "@/motion/useReducedMotion";

const SEEN_KEY = "anirx-arrival-1";
const INTRO_ATTR = "data-intro";

/**
 * CH·01 — ARRIVAL.
 *
 * The name lands first — ANIRUDH SHARMA at poster scale, readable
 * within a second. To its right, the portrait stands between two
 * tilted plates: a small sculpture of depth, the person held by
 * his own geometry.
 *
 * The opening is short and skippable (once per session): the room
 * is dark, ANIRX.IN marks the light switch, the plates arrive out
 * of depth, the veil lifts, the name rises. Reduced motion / no-JS
 * read the resting composition immediately.
 */
export function SceneArrival() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;

    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      seen = false;
    }

    const detachFns: Array<() => void> = [];

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(section);

      /* EXIT — as the name leaves, the sculpture leans away */
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: 0.5,
          },
        })
        .to(q("[data-ap-stack]"), { rotationY: 10, xPercent: 4, ease: "none", duration: 1 }, 0)
        .to(q("[data-ap-plate]"), { z: -140, ease: "none", duration: 1 }, 0)
        .to(
          q("[data-ap-nameblock]"),
          { yPercent: -12, autoAlpha: 0, ease: "none", duration: 0.75 },
          0,
        )
        .to(q("[data-ap-meta], [data-ap-lanes], [data-ap-cue]"), { autoAlpha: 0, duration: 0.3 }, 0);

      /* pointer parallax — the sculpture acknowledges the hand */
      if (window.matchMedia("(pointer: fine)").matches) {
        const stack = section.querySelector<HTMLElement>("[data-ap-stack]");
        if (stack) {
          const ry = gsap.quickTo(stack, "rotationY", { duration: 1.2, ease: "power3.out" });
          const rx = gsap.quickTo(stack, "rotationX", { duration: 1.2, ease: "power3.out" });
          const onMove = (e: PointerEvent) => {
            if (window.scrollY > section.offsetHeight * 0.55) return;
            ry((e.clientX / window.innerWidth - 0.5) * 6);
            rx(-(e.clientY / window.innerHeight - 0.5) * 3.5);
          };
          window.addEventListener("pointermove", onMove, { passive: true });
          detachFns.push(() => window.removeEventListener("pointermove", onMove));
        }
      }

      if (seen) return;

      /* THE OPENING — short, skippable, once per session */
      document.documentElement.setAttribute(INTRO_ATTR, "playing");

      gsap.set(q("[data-ap-veil]"), { opacity: 1 });
      gsap.set(q("[data-ap-floor]"), { opacity: 0 });
      gsap.set(q("[data-ap-prelude]"), { autoAlpha: 1 });
      gsap.set(q("[data-ap-wordmark]"), { autoAlpha: 0, letterSpacing: "0.9em" });
      gsap.set(q("[data-ap-dot]"), { autoAlpha: 0, scale: 0.6 });
      gsap.set(q("[data-ap-plate]"), {
        z: -720,
        rotationY: 0,
        autoAlpha: 0,
      });
      gsap.set(q("[data-ap-name-1], [data-ap-name-2]"), { yPercent: 112 });
      gsap.set(q("[data-ap-role], [data-ap-statement], [data-ap-cue]"), { autoAlpha: 0, y: 12 });
      gsap.set(q("[data-ap-rule]"), { scaleX: 0, transformOrigin: "left center" });
      gsap.set(q("[data-ap-lane]"), { autoAlpha: 0, y: 10 });

      const tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: unlock });

      tl.fromTo(
        q("[data-ap-wordmark]"),
        { autoAlpha: 0, letterSpacing: "0.9em" },
        { autoAlpha: 1, letterSpacing: "0.42em", duration: 0.7 },
        0.15,
      )
        .fromTo(q("[data-ap-dot]"), { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 0.9, scale: 1, duration: 0.45 }, 0.25)
        .to(
          q("[data-ap-plate]"),
          {
            z: (i) => REST_Z[i],
            rotationY: (i) => REST_RY[i],
            autoAlpha: 1,
            stagger: { each: 0.14, from: "edges" },
            duration: 1.05,
          },
          0.45,
        )
        .to(q("[data-ap-floor]"), { opacity: 0.9, duration: 0.9 }, 0.9)
        .to(q("[data-ap-veil]"), { opacity: 0.08, duration: 1.0, ease: "power2.out" }, 1.15)
        .to(q("[data-ap-wordmark]"), { autoAlpha: 0, y: -14, duration: 0.4 }, 1.35)
        .to(q("[data-ap-dot]"), { autoAlpha: 0, duration: 0.3 }, 1.35)
        .to(q("[data-ap-name-1]"), { yPercent: 0, duration: 0.65 }, 1.45)
        .to(q("[data-ap-name-2]"), { yPercent: 0, duration: 0.65 }, 1.62)
        .to(q("[data-ap-role]"), { autoAlpha: 1, y: 0, duration: 0.4 }, 2.05)
        .to(q("[data-ap-rule]"), { scaleX: 1, duration: 0.5, ease: "power2.inOut" }, 2.1)
        .to(q("[data-ap-statement]"), { autoAlpha: 1, y: 0, duration: 0.45 }, 2.2)
        .to(q("[data-ap-lane]"), { autoAlpha: 1, y: 0, stagger: 0.06, duration: 0.4 }, 2.25)
        .to(q("[data-ap-lane]"), { autoAlpha: 0.55, duration: 0.6 }, 2.85)
        .to(q("[data-ap-cue]"), { autoAlpha: 1, y: 0, duration: 0.35 }, 2.6)
        .to({}, { duration: 0.25 });

      lockScroll();
      const skip = () => tl.progress(1);
      window.addEventListener("wheel", skip, { once: true, passive: true });
      window.addEventListener("touchmove", skip, { once: true, passive: true });
      window.addEventListener("keydown", skip, { once: true });
      window.addEventListener("pointerdown", skip, { once: true });
      const safety = window.setTimeout(() => tl.progress(1), 6500);
      detachFns.push(() => {
        window.removeEventListener("wheel", skip);
        window.removeEventListener("touchmove", skip);
        window.removeEventListener("keydown", skip);
        window.removeEventListener("pointerdown", skip);
        window.clearTimeout(safety);
      });
    }, section);

    function lockScroll() {
      lenisStore.stop();
      document.documentElement.style.overflow = "hidden";
    }
    function unlock() {
      lenisStore.start();
      document.documentElement.style.overflow = "";
      document.documentElement.removeAttribute(INTRO_ATTR);
      try {
        window.sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        /* session-only */
      }
      ScrollTrigger.refresh();
    }

    return () => {
      detachFns.forEach((fn) => fn());
      document.documentElement.style.overflow = "";
      document.documentElement.removeAttribute(INTRO_ATTR);
      lenisStore.start();
      ctx.revert();
    };
  }, [reduced]);

  return (
    <section ref={sectionRef} id="arrival" aria-label="Anirudh Sharma" data-cine className="relative">
      <div className="relative flex h-svh flex-col overflow-hidden bg-canvas lg:block">
        {/* ghost letterforms — far behind everything */}
        <span
          aria-hidden
          data-ap-ghost-a
          className="u-hollow pointer-events-none absolute -left-[3vw] top-[8svh] hidden select-none font-display text-[26vw] font-extrabold leading-none tracking-tight opacity-[0.04] lg:block"
        >
          A
        </span>
        <span
          aria-hidden
          data-ap-ghost-x
          className="u-hollow pointer-events-none absolute -right-[3vw] bottom-[4svh] hidden select-none font-display text-[24vw] font-extrabold leading-none tracking-tight opacity-[0.03] lg:block"
        >
          X
        </span>

        <div className="flex h-full flex-col items-center justify-center gap-10 px-[var(--spacing-gutter)] pt-16 lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-0 lg:pt-0">
          {/* THE NAME */}
          <div className="relative z-20 order-1 text-center lg:left-[var(--spacing-gutter)] lg:order-none lg:text-left">
            <h1
              data-ap-nameblock
              className="font-display font-extrabold leading-[0.88] tracking-tight text-ink will-change-transform"
            >
              <span className="block overflow-hidden">
                <span
                  data-ap-name-1
                  className="block text-[clamp(2.75rem,11vw,7rem)] lg:text-[clamp(4rem,6vw,8rem)]"
                >
                  {identity.firstName}
                </span>
              </span>
              <span className="block overflow-hidden">
                <span
                  data-ap-name-2
                  className="block text-[clamp(2.75rem,11vw,7rem)] lg:text-[clamp(4rem,6vw,8rem)]"
                >
                  {identity.lastName}
                </span>
              </span>
            </h1>
            <div data-ap-meta className="mt-7 flex flex-col items-center gap-3.5 lg:items-start">
              <p
                data-ap-role
                className="flex items-center gap-4 font-mono text-[10px] tracking-[0.5em] text-ink-dim md:text-[11px]"
              >
                <span data-ap-rule aria-hidden className="block h-px w-10 bg-accent-hi" />
                {identity.role}
              </p>
              <p
                data-ap-statement
                className="max-w-[30ch] font-edit text-lg italic leading-snug text-ink-dim md:text-xl"
              >
                Too <span className="text-accent-hi">{identity.statementAccent}</span> to stay in one lane.
              </p>
            </div>
          </div>

          {/* THE SCULPTURE — portrait standing in depth */}
          <div className="arrival-stage relative z-10 order-2 mx-auto w-full max-w-[300px] lg:max-w-none lg:justify-self-center">
            <div
              data-ap-stack
              className="arrival-stack mx-auto aspect-[2/3] w-[min(62vw,240px)] lg:w-[clamp(260px,21vw,340px)]"
            >
              {/* flanking plate — left */}
              <div
                data-ap-plate
                aria-hidden
                className="arrival-plate"
                style={{
                  width: "84%",
                  height: "88%",
                  left: "-16%",
                  top: "6%",
                  transform: `translateZ(${REST_Z[0]}px) rotateY(${REST_RY[0]}deg)`,
                }}
              >
                <span className="arrival-cut" />
              </div>

              {/* flanking plate — right */}
              <div
                data-ap-plate
                aria-hidden
                className="arrival-plate"
                style={{
                  width: "84%",
                  height: "88%",
                  right: "-16%",
                  top: "8%",
                  transform: `translateZ(${REST_Z[2]}px) rotateY(${REST_RY[2]}deg)`,
                }}
              />

              {/* the portrait */}
              <figure
                data-ap-portrait
                data-cine-scale
                className="absolute inset-0 block overflow-hidden border border-line bg-canvas-2 shadow-[var(--lift)]"
                style={{ transform: `translateZ(${REST_Z[1]}px)` }}
              >
                <Image
                  src={portrait.src}
                  alt={portrait.alt}
                  fill
                  preload
                  sizes="(max-width: 1024px) 62vw, 24vw"
                  className="object-cover object-top contrast-[1.06] saturate-[0.92]"
                />
                {/* the veil — lifted by the opening; near-clear when resting */}
                <span
                  data-ap-veil
                  aria-hidden
                  className="absolute inset-0 bg-canvas opacity-[0.08]"
                />
                <figcaption className="sr-only">{portrait.alt}</figcaption>
              </figure>

              {/* pool of light beneath */}
              <span
                data-ap-floor
                aria-hidden
                className="arrival-floor opacity-90"
              />
            </div>
          </div>
        </div>

        {/* THE WORLDS — quiet index along the bottom edge */}
        <div
          data-ap-lanes
          aria-hidden
          className="absolute inset-x-0 bottom-[5svh] z-20 hidden justify-center md:flex lg:flex"
        >
          <p className="flex flex-wrap justify-center gap-x-5 gap-y-1.5 px-[var(--spacing-gutter)] font-mono text-[8px] tracking-[0.3em] md:gap-x-7 md:text-[9px] md:tracking-[0.35em]">
            {worlds.map((d) => (
              <span key={d.id} data-ap-lane className="text-ink-dim">
                {d.word}
              </span>
            ))}
          </p>
        </div>

        {/* CUE */}
        <div
          data-ap-cue
          aria-hidden
          className="absolute bottom-[1.4svh] left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center lg:flex"
        >
          <span className="block h-5 w-px overflow-hidden bg-line">
            <span className="block h-2 w-px bg-accent-hi [animation:hero-cue_2.2s_var(--ease-luxe)_infinite]" />
          </span>
        </div>

        {/* PRELUDE — the dark room: one wordmark, one point of light. JS-only theater. */}
        <div
          data-ap-prelude
          aria-hidden
          className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center gap-8 opacity-0"
        >
          <span data-ap-wordmark className="font-mono text-[12px] tracking-[0.42em] text-ink">
            ANIRX<span className="text-accent-hi">.IN</span>
          </span>
          <span
            data-ap-dot
            className="block h-[3px] w-[3px] rounded-full bg-accent-hi shadow-[0_0_16px_3px_var(--accent-soft)]"
          />
        </div>
      </div>
    </section>
  );
}

/* resting poses of the three plates: left flank, portrait, right flank */
const REST_Z = [-70, 0, -70];
const REST_RY = [34, 0, -34];
