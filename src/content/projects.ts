import type { Project } from "./types";

/**
 * Projects — data-driven, never hardcoded into page markup.
 * Fields that would need invented facts are simply absent; the
 * UI renders only what is real (§50).
 */
export const projects: Project[] = [
  {
    id: "astra",
    index: "01",
    title: "ASTRA",
    subtitle: "A personal AI assistant",
    category: "AI / TECHNOLOGY",
    year: "2025",
    featured: true,
    status: "building",
    links: [],
  },
  {
    id: "hostelmart",
    index: "02",
    title: "HOSTELMART",
    subtitle: "Commerce for hostel life",
    category: "PRODUCT / STARTUP",
    year: "2024",
    featured: true,
    status: "active",
    links: [],
  },
  {
    id: "anirx",
    index: "03",
    title: "ANIRX",
    subtitle: "This universe",
    category: "IDENTITY / SYSTEM",
    year: "2026",
    role: "Design, engineering, everything",
    technologies: ["Next.js", "TypeScript", "GSAP", "Tailwind"],
    description:
      "A personal digital universe — public identity outside, private operating system inside.",
    featured: true,
    status: "building",
    links: [],
  },
];

export const STATUS_LABEL: Record<Project["status"], string> = {
  building: "NOW BUILDING",
  active: "ACTIVE",
  draft: "DRAFT",
};

export const PROJECT_TONE: Record<string, string> = {
  astra: "var(--tone-tech)",
  hostelmart: "var(--tone-gold)",
  anirx: "var(--tone-accent)",
};
