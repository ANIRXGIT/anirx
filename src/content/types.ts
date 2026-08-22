/**
 * ANIRX content models.
 *
 * These types are the single source of truth for public content.
 * Today the data lives in typed TS modules (src/content/*).
 * Later the same shapes map 1:1 onto database rows, so no
 * component has to change when a real CMS lands.
 */

export type Visibility = "PUBLIC" | "PRIVATE";

export interface SocialLink {
  label: string;
  href: string;
  /** Rendered only when real — never a placeholder string in the UI. */
  handle?: string;
}

export interface MediaAsset {
  /** Path under /public, e.g. /media/identity/portrait.jpg */
  src: string;
  /** Flip to true once the real file exists in /public. */
  available: boolean;
  kind: "image" | "video";
  alt: string;
  /** Production note for Anirudh — what to shoot/provide. */
  spec: string;
}

/** A verified fact about Anirudh — rendered as an editorial ledger row. */
export interface Fact {
  id: string;
  index: string;
  key: string;
  value: string;
  note?: string;
}

/** One of the seven worlds — each carries its own visual treatment. */
export interface World {
  id: "film" | "edit" | "code" | "ai" | "build" | "create" | "sport";
  index: string;
  word: string;
  tag: string;
  note: string;
  status: string;
}

/** What Anirudh makes — the range, not a sales pitch. */
export interface Craft {
  id: string;
  index: string;
  label: string;
  note: string;
  tone: "accent" | "tech" | "data" | "ember" | "gold";
}

export interface Project {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  role?: string;
  technologies?: string[];
  description?: string;
  featured: boolean;
  status: "active" | "building" | "draft";
  links: { label: string; href: string }[];
}

export interface NowItem {
  id: string;
  label: string;
  value: string;
  visibility: Visibility;
}
