import type { IconPath, IconVariant } from "@shipcons/react"
import meta from "@/lib/generated/meta.json"

export type IconMeta = { name: string; component: string; group: string; tags: string[] }
export type Pack = Record<string, IconPath[]>

export const ICONS = meta as IconMeta[]
export const GROUPS = [...new Set(ICONS.map((icon) => icon.group))]
export const STYLES: { value: IconVariant; label: string }[] = [
  { value: "duo", label: "Duo" },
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

export function toSvg(paths: IconPath[], variant: IconVariant, size = 24): string {
  const body = paths.map(([d, back]) => `<path d="${d}"${back && variant === "duo" ? ' opacity=".38"' : ""}/>`).join("")
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor">${body}</svg>`
}
