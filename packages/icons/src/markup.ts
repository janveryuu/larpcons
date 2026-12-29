import type { IconPath, IconVariant } from "./icon-data.js"

/** How strongly each tone of Solid paints, at the top and at the bottom of a part: lit, body, shade. */
export const TONES = [[1, 0.8], [0.58, 0.42], [0.32, 0.2]] as const

/** Glass: a tinted pane, the colour of what is near it glowing through, a sheen on top and a bright rim. */
export const GLASS = {
  tint: 0.36, glow: 0.5, blur: 1.5, shade: 0.5, detail: 0.92, rim: 0.9,
  sheen: [0.42, 0.04],
  edge: [[0, 0.95], [0.5, 0.12], [1, 0.45]],
} as const

const stop = (at: number, opacity: number, color = "currentColor"): string =>
  `<stop${at ? ` offset="${at}"` : ""} stop-color="${color}"${opacity === 1 ? "" : ` stop-opacity="${opacity}"`}/>`
const fade = (id: string, stops: string, x2 = 0): string => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="1">${stops}</linearGradient>`

function solid(paths: IconPath[], id: string): string {
  const used = TONES.map((_, tone) => tone).filter((tone) => paths.some((p) => (p[1] ?? 0) === tone))
  const defs = used.map((tone) => fade(`${id}-${tone}`, stop(0, TONES[tone]![0]) + stop(1, TONES[tone]![1]))).join("")
  return `<defs>${defs}</defs>${paths.map(([d, tone]) => `<path fill="url(#${id}-${tone ?? 0})" d="${d}"/>`).join("")}`
}

function glass(paths: IconPath[], id: string): string {
  const panes = paths.filter((p) => p[1] === 1)
  const near = panes.length === paths.length ? panes : paths.filter((p) => p[1] !== 1 && p[1] !== 3)
  const defs = panes.length
    ? `<defs>${fade(`${id}-sheen`, stop(0, GLASS.sheen[0], "#fff") + stop(1, GLASS.sheen[1], "#fff"), 0.4)}${fade(`${id}-edge`, GLASS.edge.map(([at, o]) => stop(at, o, "#fff")).join(""), 0.5)}` +
      `<filter id="${id}-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${GLASS.blur}"/></filter>` +
      `<g id="${id}-glow" filter="url(#${id}-blur)" opacity="${GLASS.glow}">${near.map(([d]) => `<path d="${d}"/>`).join("")}</g>` +
      `${panes.map(([d], i) => `<clipPath id="${id}-${i}"><path d="${d}"/></clipPath>`).join("")}</defs>`
    : ""
  let at = 0
  return defs + paths.map(([d, tone]) => {
    if (tone !== 1) return `<path d="${d}"${tone === 2 ? ` opacity="${GLASS.shade}"` : tone === 3 ? ` fill="#fff" opacity="${GLASS.detail}"` : ""}/>`
    return `<g clip-path="url(#${id}-${at++})"><path d="${d}" opacity="${GLASS.tint}"/><use href="#${id}-glow"/><path d="${d}" fill="url(#${id}-sheen)"/><path d="${d}" fill="none" stroke="url(#${id}-edge)" stroke-width="${GLASS.rim}"/></g>`
  }).join("")
}

/** A finished SVG file. It takes the text colour around it. `id` keeps two different icons on one page apart. */
export function toSvg(paths: IconPath[], variant: IconVariant, id: string, size = 24): string {
  const inside = variant === "solid" ? solid(paths, id) : variant === "glass" ? glass(paths, id) : paths.map(([d]) => `<path d="${d}"/>`).join("")
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor">${inside}</svg>`
}
