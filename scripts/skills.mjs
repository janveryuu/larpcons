/** Gives the drawing skill its own copy of the engine, so it works in any project. */
import { readFileSync, writeFileSync } from "node:fs"
import { stripTypeScriptTypes } from "node:module"

const root = new URL("..", import.meta.url)
const source = readFileSync(new URL("packages/geometry/src/index.ts", root), "utf8")
const plain = stripTypeScriptTypes(source, { mode: "transform" }).replace(/\n\s*\n\s*\n+/g, "\n\n")
writeFileSync(new URL("skills/shipcons-draw/scripts/geometry.mjs", root), `// Generated from packages/geometry by scripts/skills.mjs. Edit it there.\n${plain}`)
console.log("skills ready")
