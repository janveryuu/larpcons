import { writeFileSync } from "node:fs"
import { join } from "node:path"
import { toSvg } from "../src/markup.ts"
import { unpack } from "./emit.mjs"

/** Contact sheet for reviewing drawings by eye. `--sheet <Group|names>` */
export function sheet(icons, baked, out, filter) {
  const want = filter.startsWith("--") ? null : filter.split(",")
  const list = icons.filter((i) => !want || want.includes(i.group) || want.includes(i.name))
  const svg = (n, key, style, size) => toSvg(unpack(baked[`${n}@${key}`][style === "glass" ? "whole" : style], style), style, `${n}-${key}`, size)
  const cell = (i) => `<div class=c><div>${svg(i.name, "soft", "solid", 84)}${svg(i.name, "soft", "cut", 38)}${svg(i.name, "soft", "line", 38)}</div>
  <div class=s>${svg(i.name, "sharp", "solid", 30)}${svg(i.name, "round", "solid", 30)}${svg(i.name, "soft", "solid", 24)}${svg(i.name, "soft", "solid", 16)}${svg(i.name, "soft", "line", 20)}<p>${i.name}</p></div></div>`
  const page = (t) => `<main class=${t}>${list.map(cell).join("")}</main>`
  writeFileSync(join(out, "sheet.html"), `<!doctype html><meta charset=utf8><style>body{margin:0;font:12px system-ui}main{display:grid;grid-template-columns:repeat(8,1fr);gap:8px;padding:10px}
  .dark{background:#0b0b0b;color:#ededed}.light{background:#fafafa;color:#111}.c{padding:12px 10px 8px;border-radius:14px;background:#161616}.light .c{background:#f0f0ef}.c div{display:flex;gap:8px;align-items:center}.s{margin-top:8px}p{margin:0 0 0 auto;opacity:.6;font-size:11px}</style>${page("dark")}${process.argv.includes("--light") ? page("light") : ""}`)
  console.log(`sheet: ${list.length} icons`)
}
