import { writeFileSync } from "node:fs"
import { join } from "node:path"

/** Contact sheet for reviewing drawings by eye. `--sheet <Group|names>` */
export function sheet(icons, baked, out, filter) {
  const want = filter.startsWith("--") ? null : filter.split(",")
  const list = icons.filter((i) => !want || want.includes(i.group) || want.includes(i.name))
  const svg = (n, key, style, size) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor">${baked[`${n}@${key}`][style]
      .map((p) => `<path d="${p.d}"${style === "duo" && p.tone === 2 ? ' opacity=".38"' : ""}/>`).join("")}</svg>`
  const cell = (i) => `<div class="c"><div>${svg(i.name, "soft", "cut", 60)}${svg(i.name, "soft", "duo", 60)}${svg(i.name, "soft", "line", 60)}</div>
  <div class="s">${svg(i.name, "sharp", "duo", 28)}${svg(i.name, "round", "duo", 28)}${svg(i.name, "sharp", "line", 28)}${svg(i.name, "round", "line", 28)}${svg(i.name, "soft", "cut", 16)}${svg(i.name, "soft", "duo", 16)}${svg(i.name, "soft", "line", 16)}</div><p>${i.name}</p></div>`
  writeFileSync(join(out, "sheet.html"), `<!doctype html><meta charset=utf8><style>body{margin:12px;font:12px system-ui;color:var(--foreground)}
  main{display:grid;grid-template-columns:repeat(6,1fr);gap:18px 14px}.c div{display:flex;gap:10px;align-items:center}.s{margin-top:8px}p{margin:4px 0 0;opacity:.6}</style><main>${list.map(cell).join("")}</main>`)
  console.log(`sheet: ${list.length} icons`)
}
