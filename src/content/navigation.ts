export interface NavItem {
  index: string;
  label: string;
  href: string;
  restricted?: boolean;
}

/**
 * The index — one entry per chapter. No "Home / About / Projects".
 */
export const navItems: NavItem[] = [
  { index: "01", label: "ENTER", href: "/#arrival" },
  { index: "02", label: "WHO'S ANI", href: "/#whos-ani" },
  { index: "03", label: "THE WORLDS", href: "/#the-worlds" },
  { index: "04", label: "THINGS I MAKE", href: "/#things-i-make" },
  { index: "05", label: "WHAT I DO", href: "/#what-i-do" },
  { index: "06", label: "MAKE SOMETHING", href: "/#make-something" },
  { index: "07", label: "THE VAULT", href: "/vault", restricted: true },
  { index: "08", label: "ANIRX", href: "/#anirx-signature" },
];
