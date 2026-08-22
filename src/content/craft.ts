import type { Craft } from "./types";

/**
 * WHAT I DO — the range of things this person likes to create.
 * Not a sales section. If someone wants to hire, they can reach
 * out later; here it only shows the spread.
 */
export const crafts: Craft[] = [
  {
    id: "video",
    index: "01",
    label: "VIDEO EDITING",
    note: "Long-form, short-form, reels — four-plus years freelance.",
    tone: "data",
  },
  {
    id: "film",
    index: "02",
    label: "FILMMAKING",
    note: "Direction and storytelling as one continuous practice.",
    tone: "accent",
  },
  {
    id: "web",
    index: "03",
    label: "WEBSITES & APPS",
    note: "Fast, intentional — from brief to deployment.",
    tone: "tech",
  },
  {
    id: "creative-tech",
    index: "04",
    label: "CREATIVE TECHNOLOGY",
    note: "Where making films and writing code feel like the same act.",
    tone: "gold",
  },
  {
    id: "ai",
    index: "05",
    label: "AI & AUTOMATION",
    note: "Building tools, not just using them.",
    tone: "tech",
  },
  {
    id: "products",
    index: "06",
    label: "BUILDING PRODUCTS",
    note: "Full product thinking — ideas that ship.",
    tone: "ember",
  },
];
