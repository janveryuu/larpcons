import { execFileSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

// A sheet of one group only loads that group.
const only = process.argv.includes("--sheet") && /^[A-Z]\w+$/.test(process.argv.at(-1)) ? process.argv.at(-1).toLowerCase() : null
const icons = only ? Object.values(await import(`../src/defs/${only}.ts`)).find(Array.isArray) : (await import("../src/all.ts")).icons

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const tmp = join(root, "build")
mkdirSync(tmp, { recursive: true })

export const ROUNDS = { sharp: 0, soft: 0.6, round: 1 }
const jobs = {}
for (const icon of icons) {
  for (const [key, round] of Object.entries(ROUNDS)) {
    jobs[`${icon.name}@${key}`] = icon.parts.map((p) => ({
      id: p.id, tone: p.tone, clear: p.clear, seal: p.seal, in: p.in, cut: p.cut, only: p.only,
      way: p.line ?? ((p.lineGeo ?? p.geo).ink ? "ink" : "edge"),
      d: p.geo({ round }),
      line: (p.lineGeo ?? p.geo)({ round, line: 1.5 }),
    }))
  }
}
writeFileSync(join(tmp, "parts.json"), JSON.stringify(jobs))
const venv = join(root, "../font/.venv", process.platform === "win32" ? "Scripts/python.exe" : "bin/python")
execFileSync(existsSync(venv) ? venv : "python3", [join(root, "scripts/bake.py"), join(tmp, "parts.json"), join(tmp, "baked.json"), ...(process.argv.includes("--sheet") ? ["--draft"] : [])], { stdio: "inherit" })
const baked = JSON.parse(readFileSync(join(tmp, "baked.json"), "utf8"))
if (process.argv.includes("--sheet")) await import("./sheet.mjs").then((m) => m.sheet(icons, baked, tmp, process.argv.at(-1)))
else await import("./emit.mjs").then((m) => m.emit(icons, baked, root))
