# ANIRX — ARCHITECTURE NOTES

Major decisions, explained simply: WHAT / WHY / HOW.

---

## Next.js 16 (App Router) + TypeScript

**WHAT** — Next.js 16.3 (React 19.2, Turbopack default).
**WHY** — Server Components keep private data off the public client by default;
Vercel deploys natively; metadata/SEO conventions are built in.
**HOW** — Routes live in `src/app`. Server Components render content; small
`'use client'` islands own animation. Next-16 conventions respected
(`proxy`, not middleware — when the Vault gate lands; async params).

## Tailwind CSS v4 + design tokens

**WHAT** — All styling runs through `src/app/globals.css` tokens.
**WHY** — Brand colors must stay controlled; modes retheme from one switch.
**HOW** — `@theme` static brand scales; `@theme inline` maps semantic tokens
(`--canvas/--ink/--accent`). `<html data-mode>` flips variables.

## Modes — NIGHT / CINEMA

**WHAT** — NIGHT is the only theme; CINEMA is an interaction mode. DAY was
removed in the 2026-08 rebuild.
**WHY** — One identity, one presentation mode. No theme drift.
**HOW** — `data-mode="night|cinema"` on `<html>`, set pre-paint by a bootstrap
script; subscribed via `useSyncExternalStore`. NIGHT persists in localStorage.
CINEMA never overwrites it: chrome fades, Lenis slows, contextual letterbox
bars slide while `[data-cine]` moments own the screen (`CinemaDirector`),
media steps closer (`data-cine-scale`).

## GSAP + ScrollTrigger + Lenis

**WHAT** — Cinematic scroll engine (`src/motion/`).
**WHY** — The homepage is a scroll-controlled narrative.
**HOW** — One registry (`motion/gsap.ts`); Lenis driven by GSAP's ticker
(`motion/SmoothScroll.tsx`); scenes own timelines inside `gsap.context()` and
revert on unmount. `prefers-reduced-motion` skips pinning/intro entirely —
content stays fully readable without JS by design.

## Content layer — `src/content/`

**WHAT** — Typed TS modules as the interim CMS: `identity.ts` (facts,
portrait/candid assets, RIGHT NOW), `worlds.ts` (seven worlds),
`craft.ts` (capabilities), `projects.ts` (ASTRA/HOSTELMART/ANIRX),
`navigation.ts` (chapter index), `site.ts` (domain/socials/email).
**WHY** — Anirudh edits real files today; shapes map to DB rows later.
**RULE** — Nothing invented. Unknown fields are omitted, never faked;
placeholder strings never render.

## Media slots — derived visuals, never placeholders

**WHAT** — `components/ui/MediaSlot.tsx` + `public/media/ASSETS.md`.
**HOW** — `available:true` renders the real asset; false renders a composed
derived studio visual. Asset specs live ONLY in ASSETS.md. Media budget:
one portrait (hero, used once) + one optional candid.

## Homepage composition (2026-08 rebuild)

One continuous film, eight chapters (`components/experience/home/`):

1. **ARRIVAL** — name lands immediately at poster scale; portrait stands
   between two tilted plates (CSS-3D, pointer tilt). Opening ≤2.6 s,
   skippable, once per session; reduced/no-JS reads the rest state.
2. **WHO'S ANI** — editorial dossier: traits, candid slot, ruled fact
   ledger, RIGHT NOW strip.
3. **THE WORLDS** — desktop pins one room; scroll swaps seven *real*
   objects (film frame, edit timeline, this repo's code fragment, ASTRA
   identity, HOSTELMART blueprint, ANIRX mark, sport energy). Rail is
   clickable. Mobile/reduced-motion stacks the same panels.
4. **THINGS I MAKE** — artifact chapters with derived per-project visuals
   (node lattice / crates / layered mark). Titles size fluidly per word
   length to prevent overflow.
5. **WHAT I DO** — numbered range index; not a sales grid.
6. **MAKE SOMETHING** — MAKE / SOMETHING / WITH ME. beats → verbs → email.
7. **THE VAULT** — sealed near-black band outside the public language;
   REQUEST ENTRY links to `/vault`.
8. **ANIRX** — end title; hollow→filled scrub (filled layer owns layout to
   avoid overflow), sign-off, small print.

## THE VAULT (Phase 3) — security direction

Real server-side auth (password + email OTP, signed session cookie,
Next-16 `proxy.ts`) when built. No CSS-only secrecy, ever. `robots.ts`
already disallows indexing; `/vault` lives outside the `(public)` route
group so public chrome never crosses the door.

## Repository hygiene

`svaro/` is an unrelated application sharing this repository folder. It is
excluded from the ANIRX TypeScript scope (`tsconfig.json`) and must never be
staged, modified, or deployed by ANIRX work.

## Verification loop

`npm run build` + `npx eslint src` + rendered inspection at 1920×1080,
1440×900, 390×844 before any release. The number seven recurs silently.
