import type { SocialLink } from "./types";

export const site = {
  name: "ANIRX",
  domain: "anirx.in",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  owner: "Anirudh Sharma",
  role: "Creative Technologist",
  statement: "TOO CURIOUS TO STAY IN ONE LANE.",
  description:
    "ANIRX — the personal digital universe of Anirudh Sharma: filmmaking, editing, code, building, sport and everything in between.",
  /** Verified contact address. */
  email: "hello@anirx.in",
} as const;

export const socials: SocialLink[] = [
  // [ADD REAL PROFILE URLS] before launch — labels render now, handles never.
  { label: "GitHub", href: "https://github.com/" },
  { label: "LinkedIn", href: "https://linkedin.com/" },
  { label: "Instagram", href: "https://instagram.com/" },
  { label: "YouTube", href: "https://youtube.com/" },
];
