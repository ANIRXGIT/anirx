import type { World } from "./types";

/**
 * THE WORLDS — the lanes of one person. Each world owns one room
 * on the stage: its light, its structure, its motion. The number
 * is what it is; it is never mentioned in copy.
 */
export const worlds: World[] = [
  {
    id: "film",
    index: "01",
    word: "FILM",
    tag: "DIRECTION",
    note: "Stories told at 24fps.",
    status: "ACTIVE",
  },
  {
    id: "edit",
    index: "02",
    word: "EDIT",
    tag: "POST",
    note: "Rhythm, pacing, restraint.",
    status: "4+ YRS FREELANCE",
  },
  {
    id: "code",
    index: "03",
    word: "CODE",
    tag: "SYSTEMS",
    note: "Software as a creative material.",
    status: "ACTIVE",
  },
  {
    id: "ai",
    index: "04",
    word: "AI",
    tag: "EXPERIMENT",
    note: "Curiosity with a compiler.",
    status: "BUILDING ASTRA",
  },
  {
    id: "build",
    index: "05",
    word: "BUILD",
    tag: "PRODUCT",
    note: "Ideas that ship.",
    status: "HOSTELMART · ANIRX",
  },
  {
    id: "create",
    index: "06",
    word: "CREATE",
    tag: "MAKING",
    note: "The default state.",
    status: "ALWAYS",
  },
  {
    id: "sport",
    index: "07",
    word: "SPORT",
    tag: "PLAY + DISCIPLINE",
    note: "Football, cricket, swimming, chess, the gym.",
    status: "DAILY",
  },
];

export const TONE_VAR: Record<World["id"], string> = {
  film: "var(--tone-accent)",
  edit: "var(--tone-data)",
  code: "var(--tone-tech)",
  ai: "var(--tone-tech)",
  build: "var(--tone-gold)",
  create: "var(--tone-gold)",
  sport: "var(--tone-ember)",
};
