/** The working name lives here and in the package names. Change it once, then run `pnpm prepare:data`. */
export const SITE = {
  name: "Shipcons",
  slug: "shipcons",
  package: "@shipcons/react",
  title: "Shipcons: icons, type and motion that share one shape",
  description:
    "Free, open source icons, typefaces, motion components and agent skills for developers. 125 animated icons in three styles, all drawn by one engine.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  /** Owner/name on GitHub. Set it when the repository exists. */
  repo: process.env.NEXT_PUBLIC_REPO ?? "",
} as const

export const NAV = [
  { href: "/icons", label: "Icons" },
  { href: "/type", label: "Type" },
  { href: "/motion", label: "Motion" },
  { href: "/skills", label: "Skills" },
  { href: "/docs", label: "Docs" },
] as const

export const repoSlug = SITE.repo || `OWNER/${SITE.slug}`
