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
const STYLES = ["cut", "duo", "line"]
const UI = ["search", "copy", "check", "download", "sun", "moon", "monitor", "menu", "close", "arrow-right", "play", "pause", "plus", "minus", "chevron-down", "terminal", "code", "external", "trash", "home", "settings", "bell", "user", "folder", "calendar", "heart", "star", "mail", "lock", "camera", "image", "music", "globe", "bookmark", "chat", "cloud", "send", "link", "list", "cursor", "gift", "sliders", "wallet", "layers", "location"]

rmSync(join(web, "public/data"), { recursive: true, force: true })
mkdirSync(join(web, "public/data"), { recursive: true })
mkdirSync(join(web, "lib/generated"), { recursive: true })
const meta = read("meta.json")
const packs = Object.fromEntries(STEPS.map((s) => [s, read(`${s}.json`)]))
const only = (pack, style, names) => Object.fromEntries((names ?? Object.keys(pack)).map((n) => [n, pack[n][style]]))

write("lib/generated/meta.json", meta)
write("lib/generated/soft-duo.json", only(packs.soft, "duo"))
for (const step of STEPS) {
  write(`lib/generated/${step}.json`, packs[step])
  for (const style of STYLES) write(`public/data/${step}-${style}.json`, only(packs[step], style))
}
const known = new Set(meta.map((m) => m.name))
const missing = UI.filter((n) => !known.has(n))
if (missing.length) console.log("Not in the set:", missing.join(", "))
write("lib/generated/ui.json", Object.fromEntries(STEPS.map((s) => [s, only(packs[s], "duo", UI.filter((n) => known.has(n)))])))

// The drawing skill's own example, drawn at eleven roundnesses, and what its checker really answers.
const skill = join(web, "../../skills/larpcons-draw")
const { default: invoice } = await import(pathToFileURL(join(skill, "examples/invoice.icon.mjs")).href)
const answers = execFileSync(process.execPath, [join(skill, "scripts/check.mjs"), join(skill, "examples/invoice.icon.mjs")], { encoding: "utf8" }).split("\n").map((l) => l.trim())
write("lib/generated/invoice.json", {
  paths: Array.from({ length: 11 }, (_, i) => invoice.parts.map((p) => [p.shape({ round: i / 10 }).join(""), p.tone === 2 ? 1 : 0])),
  lines: answers.filter((l) => /^ok\s+(\d parts|has a|round 0\.6: (longest|gap|total))|^PASS/.test(l)).map((l) => l.replace(/^(ok|PASS)\s+/, "")),
})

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
const items = {}
items["icon-base"] = {
  name: "icon-base", type: "registry:component", title: "Icon base", description: "Shared by every icon. Plays the motion and draws the three styles.",
  files: [
    { path: "components/icons/create-icon.tsx", target: "components/icons/create-icon.tsx", type: "registry:component", content: src("create-icon.tsx").replace("./icon-data.js", "./icon-data") },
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
