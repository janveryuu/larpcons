/** Copies what the site needs out of packages/. Run it after changing icons or fonts. */
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { execFileSync } from "node:child_process"
import { join } from "node:path"
import { pathToFileURL } from "node:url"

const web = join(import.meta.dirname, "..")
const icons = join(web, "../../packages/icons")
const font = join(web, "../../packages/font")
const read = (path) => JSON.parse(readFileSync(join(icons, "build", path), "utf8"))
const write = (path, data) => writeFileSync(join(web, path), JSON.stringify(data))

const STEPS = ["sharp", "soft", "round"]
const STYLES = ["solid", "glass", "cut", "line"]
const UI = ["search", "copy", "check", "download", "sun", "moon", "monitor", "menu", "close", "arrow-right", "arrow-left", "play", "pause", "plus", "minus", "trash", "star", "music", "gift", "cloud", "chat", "wallet", "sliders", "location", "list", "layers", "cursor", "bell", "home", "folder", "camera", "heart", "lock", "globe", "calendar", "grid", "code", "users", "user", "mail", "send", "link", "image", "bookmark", "settings", "edit", "eye", "bolt"]

rmSync(join(web, "public/data"), { recursive: true, force: true })
mkdirSync(join(web, "public/data"), { recursive: true })
mkdirSync(join(web, "lib/generated"), { recursive: true })
const meta = read("meta.json")
const packs = Object.fromEntries(STEPS.map((s) => [s, read(`${s}.json`)]))
const only = (pack, style, names) => Object.fromEntries((names ?? Object.keys(pack)).map((n) => [n, pack[n][style]]))

write("lib/generated/meta.json", meta)
write("lib/generated/soft-solid.json", only(packs.soft, "solid"))
write("lib/generated/morph.json", only(packs.soft, "cut", ["heart", "star", "bell", "play", "pause", "cloud", "lock", "home"]))
// One icon in all four styles, for the style picker
write("lib/generated/samples.json", Object.fromEntries(STEPS.map((s) => [s, packs[s].folder])))
for (const step of STEPS) {
  write(`lib/generated/${step}.json`, packs[step])
  for (const style of STYLES) write(`public/data/${step}-${style}.json`, only(packs[step], style))
}
const known = new Set(meta.map((m) => m.name))
const missing = UI.filter((n) => !known.has(n))
if (missing.length) console.log("Not in the set:", missing.join(", "))
write("lib/generated/ui.json", Object.fromEntries(STEPS.map((s) => [s, only(packs[s], "solid", UI.filter((n) => known.has(n)))])))

// The drawing skill's own example, drawn at eleven roundnesses, and what its checker really answers.
const skill = join(web, "../../skills/larpcons-draw")
const { default: invoice } = await import(pathToFileURL(join(skill, "examples/invoice.icon.mjs")).href)
const answers = execFileSync(process.execPath, [join(skill, "scripts/check.mjs"), join(skill, "examples/invoice.icon.mjs")], { encoding: "utf8" }).split("\n").map((l) => l.trim())
write("lib/generated/invoice.json", {
  // The same shape as lib/live.ts, so the site draws it with the same component.
  drawings: Array.from({ length: 11 }, (_, i) => invoice.parts.map((p, n) => {
    const at = (part) => part.shape({ round: i / 10 })
    const host = (id) => id && at(invoice.parts.find((h) => h.id === id))
    return { d: at(p), tone: p.tone - 1, clip: host(p.in), cuts: invoice.parts.slice(n + 1).filter((q) => q.clear || q.tone !== 1 || !q.in).map((q) => ({ d: at(q), room: q.clear ?? 0, clip: host(q.in) })) }
  })),
  lines: answers.filter((l) => /^ok\s+(\d parts|has a|round 0\.6: (longest|every|parts|\d+%))|^PASS/.test(l)).map((l) => l.replace(/^(ok|PASS)\s+/, "")),
})

// The skills as books: every SKILL.md, split into chapters of small blocks that a page can hold.
function chapters(text) {
  const [, , main] = text.split(/^---$/m)
  const out = [{ title: "", blocks: [] }]
  const lines = main.split("\n")
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const put = (block) => out.at(-1).blocks.push(block)
    if (!line.trim() || line.startsWith("# ")) continue
    if (line.startsWith("## ")) out.push({ title: line.slice(3).replace(/^\d+\. /, ""), blocks: [] })
    else if (line.startsWith("```")) {
      const code = []
      while (!lines[++i].startsWith("```")) code.push(lines[i])
      put({ kind: "code", text: code.join("\n") })
    } else if (line.startsWith("|")) {
      const rows = []
      for (; lines[i]?.startsWith("|"); i++) rows.push(lines[i].split("|").slice(1, -1).map((c) => c.trim()))
      put({ kind: "table", head: rows[0], rows: rows.slice(2) })
    } else if (/^(- |\d+\. )/.test(line)) put({ kind: "item", mark: /^\d+/.exec(line)?.[0] ?? "", text: line.replace(/^(- |\d+\. )/, "") })
    else if (/^\*\*[^*]+\*\*$/.test(line)) put({ kind: "sub", text: line.slice(2, -2) })
    else put({ kind: "text", text: line })
  }
  return out
}
write("lib/generated/books.json", Object.fromEntries(["draw", "motion", "review"].map((name) => [`larpcons-${name}`, chapters(readFileSync(join(web, `../../skills/larpcons-${name}/SKILL.md`), "utf8").replace(/\r/g, ""))])))

mkdirSync(join(web, "public/fonts"), { recursive: true })
for (const [from, to] of [
  ["LarpconsDisplay-Variable.woff2", "fonts"], ["LarpconsText-Web.woff2", "fonts"],
  ["LarpconsDisplay-Variable.woff2", "public/fonts"], ["LarpconsDisplay-Variable.ttf", "public/fonts"],
  ["LarpconsText-Variable.woff2", "public/fonts"], ["LarpconsText-Variable.ttf", "public/fonts"], ["LarpconsText-Web.woff2", "public/fonts"], ["LarpconsText-Latin.woff2", "public/fonts"],
]) {
  const source = join(font, "dist", from)
  if (existsSync(source)) copyFileSync(source, join(web, to, from))
  else console.log("Font not built yet:", from)
}
copyFileSync(join(font, "OFL.txt"), join(web, "public/fonts/OFL.txt"))
copyFileSync(join(font, "OFL.txt"), join(web, "fonts/OFL.txt"))
console.log(`${meta.length} icons ready`)

/* ---- shadcn registry: icons and motion components people copy into their own project ---- */
const src = (path) => readFileSync(join(icons, "src", path), "utf8")
const own = (code) => code.replace(/(from "\.\/[\w-]+)\.js"/g, '$1"')
const items = {}
items["icon-base"] = {
  name: "icon-base", type: "registry:component", title: "Icon base", description: "Shared by every icon. Plays the motion and draws the four styles.",
  files: [
    { path: "components/icons/create-icon.tsx", target: "components/icons/create-icon.tsx", type: "registry:component", content: own(src("create-icon.tsx")) },
    ...["paint.tsx", "markup.ts"].map((file) => ({ path: `components/icons/${file}`, target: `components/icons/${file}`, type: "registry:component", content: own(src(file)) })),
    { path: "components/icons/icon-data.ts", target: "components/icons/icon-data.ts", type: "registry:component", content: src("icon-data.ts") },
  ],
}
for (const icon of meta) {
  const data = packs.soft[icon.name]
  const lines = STYLES.map((s) => `  ${s}: ${JSON.stringify(data[s])},`).join("\n")
  items[icon.name] = {
    name: icon.name, type: "registry:component", title: icon.component, description: `Animated ${icon.name.replace(/-/g, " ")} icon`,
    registryDependencies: ["{URL}/r/icon-base.json"],
    files: [{
      path: `components/icons/${icon.name}.tsx`, target: `components/icons/${icon.name}.tsx`, type: "registry:component",
      content: `"use client"\n\nimport { createIcon } from "./create-icon"\n\nexport const ${icon.component} = /* @__PURE__ */ createIcon("${icon.component}", {\n${lines}\n})\n`,
    }],
  }
}
const { COMPONENTS } = await import("../lib/components.ts")
for (const item of COMPONENTS) {
  items[item.slug] = {
    name: item.slug, type: "registry:component", title: item.name, description: item.summary, dependencies: item.needs,
    files: [{ path: `components/motion/${item.slug}.tsx`, target: `components/motion/${item.slug}.tsx`, type: "registry:component", content: readFileSync(join(web, "registry/motion", `${item.slug}.tsx`), "utf8") }],
  }
}
write("lib/generated/registry.json", items)
console.log(`${Object.keys(items).length} registry items`)
