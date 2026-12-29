import { toSvg as draw, type IconPath, type IconVariant } from "@larpcons/react"
import meta from "@/lib/generated/meta.json"

export type IconMeta = { name: string; component: string; group: string; tags: string[] }
export type Pack = Record<string, IconPath[]>

export const ICONS = meta as IconMeta[]
export const GROUPS = [...new Set(ICONS.map((icon) => icon.group))]
export const STYLES: { value: IconVariant; label: string }[] = [
  { value: "solid", label: "Solid" },
  { value: "glass", label: "Glass" },
  { value: "cut", label: "Cut" },
  { value: "line", label: "Line" },
]

/** Every word must start a word in the name, tags or group. Exact names come first. */
export function findIcons(query: string, group?: string): IconMeta[] {
  const words = query.trim().toLowerCase().split(/[\s-]+/).filter(Boolean)
  const list = group ? ICONS.filter((icon) => icon.group === group) : ICONS
  if (!words.length) return list
  const score = (icon: IconMeta): number => {
    const own = icon.name.split("-")
    const more = [...icon.tags, icon.group.toLowerCase()]
    let total = 0
    for (const word of words) {
      if (own.includes(word)) total += 4
      else if (own.some((w) => w.startsWith(word))) total += 3
      else if (more.includes(word)) total += 2
      else if (more.some((w) => w.startsWith(word))) total += 1
      else return 0
    }
    return total
  }
  return list
    .map((icon) => [score(icon), icon] as const)
    .filter(([s]) => s > 0)
    .sort((a, b) => b[0] - a[0])
    .map(([, icon]) => icon)
}

/** The text colour of a preview, or none to leave the icon in black and white. */
export const COLORS = [
  { name: "Text colour", value: "" },
  { name: "Orange", value: "#ff5a2b" },
  { name: "Yellow", value: "#f2b400" },
  { name: "Green", value: "#1dab6e" },
  { name: "Sky", value: "#1fa9da" },
  { name: "Blue", value: "#2f62ff" },
  { name: "Pink", value: "#ff5c9e" },
] as const

export const toSvg = (icon: string, paths: IconPath[], variant: IconVariant, size = 24, color = ""): string => {
  const svg = draw(paths, variant, icon, size)
  return color ? svg.replaceAll("currentColor", color) : svg
}
