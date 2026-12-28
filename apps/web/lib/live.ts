/** Draws icons at any roundness, straight from the drawings. Loaded on demand: most visitors only need the baked sets. */
import { icons } from "@engine/icons/src/all.ts"
import type { IconDef } from "@engine/icons/src/define.ts"

export type LivePart = { d: string[]; back: boolean; gaps: string[]; holes: string[] }
const byName = new Map<string, IconDef>(icons.map((icon) => [icon.name, icon]))
export const GAP = 1.35

/** The Duo style, before baking: gaps and marks are listed for a mask to remove. */
export function drawDuo(name: string, round: number): LivePart[] {
  const icon = byName.get(name)
  if (!icon) return []
  const parts = icon.parts.filter((p) => !p.only || p.only.includes("duo"))
  const shape = (id: string): string[] => parts.find((p) => p.id === id)?.geo({ round }) ?? []
  const tone = (id: string): number => parts.find((p) => p.id === id)?.tone ?? 1
  return parts
    .filter((p) => !p.on || tone(p.on) === 2)
    .map((p) => ({
      d: p.geo({ round }),
      back: p.tone === 2,
      gaps: (p.gap ?? []).flatMap(shape),
      holes: p.tone === 1 ? parts.filter((m) => m.on === p.id).flatMap((m) => shape(m.id)) : [],
    }))
}
