import type { Fact, MediaAsset, NowItem } from "./types";

/**
 * Identity layer — who Anirudh is, expressed as data.
 * Personal copy only; nothing here may be invented.
 *
 * MEDIA BUDGET: the homepage runs on TWO personal assets
 * (the portrait, and one optional candid). They are reused
 * through crops, masks, filters and framing — never faked.
 * Shoot specs: public/media/ASSETS.md
 */

export const identity = {
  fullName: "ANIRUDH SHARMA",
  firstName: "ANIRUDH",
  lastName: "SHARMA",
  role: "CREATIVE TECHNOLOGIST",
  statement: "TOO CURIOUS TO STAY IN ONE LANE.",
  statementAccent: "curious",
  roleNote: "FILM · EDIT · CODE · AI · BUILD",
};

/** 01 — the main portrait. The identity image. Used once. */
export const portrait: MediaAsset = {
  src: "/media/identity/portrait.jpg",
  available: true,
  kind: "image",
  alt: "Portrait of Anirudh Sharma",
  spec: "MAIN PORTRAIT — see ASSETS.md §02",
};

/** 02 — optional candid / action still. The humanity counterweight. */
export const candid: MediaAsset = {
  src: "/media/identity/candid.jpg",
  available: false,
  kind: "image",
  alt: "Anirudh, candid — between takes, mid-motion, mid-life",
  spec: "SECONDARY IMAGE (optional) — see ASSETS.md §03",
};

/**
 * THE FACTS — verified only. Rendered as an editorial ledger.
 * A fact without a source does not enter this list.
 */
export const facts: Fact[] = [
  { id: "study", index: "01", key: "STUDYING", value: "CSE — THAPAR INSTITUTE" },
  { id: "edit", index: "02", key: "EDITING", value: "4+ YEARS FREELANCE" },
  { id: "film", index: "03", key: "MAKING", value: "FILMS" },
  { id: "code", index: "04", key: "WRITING", value: "CODE" },
  { id: "ai", index: "05", key: "EXPERIMENTING", value: "AI" },
  { id: "build", index: "06", key: "BUILDING", value: "PRODUCTS THAT SHIP" },
  { id: "sport", index: "07", key: "PLAYING", value: "FOOTBALL · CRICKET · SWIMMING · CHESS" },
  { id: "gym", index: "08", key: "TRAINING", value: "DAILY" },
];

/**
 * RIGHT NOW — will later be driven by the private dashboard.
 * PRIVATE items never reach the public bundle; [ADD …] items never render.
 */
export const rightNow: NowItem[] = [
  { id: "focus", label: "FOCUS", value: "ANIRX", visibility: "PUBLIC" },
  { id: "building", label: "BUILDING", value: "ASTRA", visibility: "PUBLIC" },
  { id: "training", label: "TRAINING", value: "PHYSIQUE", visibility: "PUBLIC" },
  { id: "learning", label: "LEARNING", value: "AI / PRODUCT ENGINEERING", visibility: "PUBLIC" },
];

export const publicNow = rightNow.filter((item) => item.visibility === "PUBLIC");
