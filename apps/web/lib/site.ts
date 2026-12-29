/** The name lives here and in the package names. Change it once, then run `pnpm prepare:data`. */
export const SITE = {
  name: "Larpcons",
  slug: "larpcons",
  package: "@larpcons/react",
  title: "Larpcons: icons, fonts and motion that share one shape",
  description:
    "Free, open source icons, fonts, motion components and agent skills for developers. 125 animated icons in four styles, all drawn by one engine.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  /** Owner/name on GitHub. A fork can point this at itself. */
  repo: process.env.NEXT_PUBLIC_REPO ?? "janveryuu/larpcons",
} as const

export const NAV = [
  { href: "/icons", label: "Icons" },
  { href: "/fonts", label: "Fonts" },
  { href: "/motion", label: "Motion" },
  { href: "/skills", label: "Skills" },
  { href: "/docs", label: "Docs" },
] as const
