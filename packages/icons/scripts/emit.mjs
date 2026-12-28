import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { gzipSync } from "node:zlib"
import { grow } from "../src/define.ts"

const STYLES = ["cut", "duo", "line"]
const pascal = (s) => s.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("")
export const componentName = (name) => `${pascal(name)}Icon`

/** [path, back?, motion?] keeps generated files small */
export function pack(icon, drawn) {
  const rest = grow(1.08, 1.08, 12, 12, 480)
  return Object.fromEntries(
    STYLES.map((style) => {
      const parts = drawn[style].map((p) => {
        const move = icon.parts.find((q) => q.id === p.id && (!q.only || q.only.includes(style)))?.move
        return { ...p, move }
      })
      // When the moving mark became a hole, the whole icon answers instead.
      const still = parts.every((p) => !p.move)
      return [style, parts.map((p) => {
        const move = p.move ?? (still ? rest : undefined)
        return move ? [p.d, p.tone === 2 ? 1 : 0, move] : p.tone === 2 ? [p.d, 1] : [p.d]
      })]
    })
  )
}

export function toSvg(parts, style) {
  const body = parts.map(([d, isBack]) => `<path d="${d}"${style === "duo" && isBack ? ' opacity=".38"' : ""}/>`).join("")
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">${body}</svg>`
}

export function emit(icons, baked, root) {
  const gen = join(root, "src/generated")
  const svg = join(root, "svg")
  for (const dir of [gen, svg]) rmSync(dir, { recursive: true, force: true })
  mkdirSync(join(gen, "data"), { recursive: true })
  mkdirSync(join(gen, "icons"), { recursive: true })
  const packs = { sharp: {}, soft: {}, round: {} }
  for (const icon of icons) {
    for (const key of Object.keys(packs)) {
      const data = pack(icon, baked[`${icon.name}@${key}`])
      packs[key][icon.name] = data
      for (const style of STYLES) {
        const dir = join(svg, key, style)
        mkdirSync(dir, { recursive: true })
        writeFileSync(join(dir, `${icon.name}.svg`), toSvg(data[style], style) + "\n")
      }
    }
    writeFileSync(join(gen, "data", `${icon.name}.ts`),
      `import type { IconData } from "../../icon-data.js"\n\nexport const ${icon.name.replace(/-(\w)/g, (_, c) => c.toUpperCase())}Data: IconData = ${JSON.stringify(packs.soft[icon.name])}\n`)
    const v = `${icon.name.replace(/-(\w)/g, (_, c) => c.toUpperCase())}Data`
    writeFileSync(join(gen, "icons", `${icon.name}.ts`),
      `"use client"\n\nimport { createIcon } from "../../create-icon.js"\nimport { ${v} } from "../data/${icon.name}.js"\n\nexport const ${componentName(icon.name)} = /* @__PURE__ */ createIcon("${componentName(icon.name)}", ${v})\n`)
  }
  const lines = (f) => icons.map(f).join("\n") + "\n"
  writeFileSync(join(gen, "index.ts"), lines((i) => `export { ${componentName(i.name)} } from "./icons/${i.name}.js"`))
  writeFileSync(join(gen, "static.ts"),
    `import { createStaticIcon } from "../create-static-icon.js"\n` +
    lines((i) => { const v = i.name.replace(/-(\w)/g, (_, c) => c.toUpperCase()); return `import { ${v}Data } from "./data/${i.name}.js"` }) +
    lines((i) => { const v = i.name.replace(/-(\w)/g, (_, c) => c.toUpperCase()); return `export const ${componentName(i.name)} = /* @__PURE__ */ createStaticIcon("${componentName(i.name)}", ${v}Data)` }))
  const meta = icons.map((i) => ({ name: i.name, component: componentName(i.name), group: i.group, tags: i.tags }))
  writeFileSync(join(root, "build/meta.json"), JSON.stringify(meta))
  for (const [k, v] of Object.entries(packs)) writeFileSync(join(root, `build/${k}.json`), JSON.stringify(v))
  const sizes = Object.entries(packs.soft).map(([n, d]) => [gzipSync(JSON.stringify(d)).length, n]).sort((a, b) => b[0] - a[0])
  console.log(`${icons.length} icons, ${icons.length * 9} SVG files. Data per icon (gzip): median ${sizes[sizes.length >> 1][0]} B, largest ${sizes[0].reverse().join(" ")} B`)
}
