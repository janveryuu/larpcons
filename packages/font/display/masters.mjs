import { mkdirSync, writeFileSync } from "node:fs"
import { ACCENTS, make } from "./glyphs.ts"

const out = new URL("../build/", import.meta.url)
mkdirSync(out, { recursive: true })
const masters = [300, 550, 800].flatMap((weight) => [0, 0.6, 1].map((round) => ({ weight, round })))
const data = masters.map((m) => ({ ...m, glyphs: make(m) }))
const first = data[0].glyphs
for (const m of data) for (const [name, g] of Object.entries(m.glyphs)) {
  const shape = (x) => x.contours.map((c) => c.length).join()
  if (shape(g) !== shape(first[name])) throw new Error(`${name} changes shape between masters`)
  if (JSON.stringify(g).includes("null")) throw new Error(`${name} has a broken number at ${m.weight}/${m.round}`)
}
writeFileSync(new URL("display.json", out), JSON.stringify({ masters: data, accents: ACCENTS }))
console.log(`${Object.keys(first).length} drawings, ${Object.keys(ACCENTS).length} accented letters, ${data.length} masters`)
