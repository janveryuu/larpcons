/** Draws icons at any roundness, straight from the drawings. Loaded on demand: most visitors only need the baked sets. */
import { icons } from "@engine/icons/src/all.ts"
import type { IconDef } from "@engine/icons/src/define.ts"

type Cut = { d: string[]; room: number; clip?: string[] }
export type LivePart = { d: string[]; tone: number; clip?: string[]; cuts: Cut[] }
const byName = new Map<string, IconDef>(icons.map((icon) => [icon.name, icon]))

/** Solid, before baking: what each part loses to the parts in front of it is listed for a mask to remove. */
export function drawSolid(name: string, round: number): LivePart[] {
  const icon = byName.get(name)
  if (!icon) return []
  const parts = icon.parts.filter((p) => !p.only || p.only.includes("solid"))
  const shapes = new Map(parts.map((p) => [p.id, p.geo({ round })]))
  const host = (id?: string): string[] | undefined => (id ? shapes.get(id) : undefined)
  return parts.map((p, i) => ({
    d: shapes.get(p.id)!,
    tone: p.tone - 1,
    clip: host(p.in),
    cuts: parts.slice(i + 1).filter((q) => q.clear || q.tone !== 1 || !q.in).map((q) => ({
      d: q.seal ? shapes.get(q.id)!.map((d) => `${d.split("Z")[0]}Z`) : shapes.get(q.id)!,
      room: q.clear ?? 0,
      clip: host(q.in),
    })),
  }))
}
