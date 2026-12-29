#!/usr/bin/env node
/**
 * Measures a drawing against the rules of the set, then writes the files.
 * node check.mjs <file.icon.mjs> [--svg out.svg] [--react out.tsx] [--sheet out.html] [--round 0.6]
 */
import { writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"

const RULES = { parts: [2, 7], margin: 0.3, longest: [15, 23.4], thin: 1.2, clear: 0.5, seen: 0.8, melt: 3, lit: [0.04, 0.85] }
const [file, ...rest] = process.argv.slice(2)
if (!file) {
  console.error("Usage: node check.mjs <file.icon.mjs> [--svg out.svg] [--react out.tsx] [--sheet out.html] [--round 0.6]")
  process.exit(2)
}
const option = (name) => (rest.includes(`--${name}`) ? rest[rest.indexOf(`--${name}`) + 1] : undefined)
const icon = (await import(pathToFileURL(resolve(file)).href)).default
const chosen = Number(option("round") ?? 0.6)
const draw = (part, round) => (typeof part.shape === "function" ? part.shape({ round }) : [part.shape].flat())

/* ---- paths to polygons ---- */
function flatten(d) {
  const tokens = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? []
  const loops = []
  let loop = [], x = 0, y = 0, i = 0, op = "", last = null
  const next = () => Number(tokens[i++])
  const to = (nx, ny) => { loop.push([nx, ny]); x = nx; y = ny }
  const curve = (p) => { for (let k = 1; k <= 24; k++) to(...p(k / 24)) }
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) op = tokens[i++]
    const rel = op === op.toLowerCase(), ox = rel ? x : 0, oy = rel ? y : 0
    const kind = op.toUpperCase()
    if (kind === "Z") { if (loop.length) { loops.push(loop); [x, y] = loop[0]; loop = [] } last = null; continue }
    if (kind === "M") { if (loop.length) loops.push(loop); loop = []; to(ox + next(), oy + next()); op = rel ? "l" : "L"; last = null; continue }
    if (kind === "L") { to(ox + next(), oy + next()); last = null }
    else if (kind === "H") { to(ox + next(), y); last = null }
    else if (kind === "V") { to(x, oy + next()); last = null }
    else if (kind === "C" || kind === "S") {
      const a = [x, y]
      const b = kind === "C" ? [ox + next(), oy + next()] : last?.[0] === "C" ? [2 * x - last[1], 2 * y - last[2]] : a
      const c = [ox + next(), oy + next()], e = [ox + next(), oy + next()]
      curve((t) => [0, 1].map((k) => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * e[k]))
      last = ["C", ...c]
    } else if (kind === "Q" || kind === "T") {
      const a = [x, y]
      const b = kind === "Q" ? [ox + next(), oy + next()] : last?.[0] === "Q" ? [2 * x - last[1], 2 * y - last[2]] : a
      const e = [ox + next(), oy + next()]
      curve((t) => [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * b[k] + t * t * e[k]))
      last = ["Q", ...b]
    } else if (kind === "A") {
      let rx = Math.abs(next()), ry = Math.abs(next())
      const turn = (next() * Math.PI) / 180, large = next(), sweep = next(), ex = ox + next(), ey = oy + next()
      const cos = Math.cos(turn), sin = Math.sin(turn), sx = x, sy = y
      const dx = (sx - ex) / 2, dy = (sy - ey) / 2
      const px = cos * dx + sin * dy, py = -sin * dx + cos * dy
      const grow = Math.sqrt(Math.max(1, (px / rx) ** 2 + (py / ry) ** 2)); rx *= grow; ry *= grow
      const under = Math.max(0, (rx * ry) ** 2 - (rx * py) ** 2 - (ry * px) ** 2) / ((rx * py) ** 2 + (ry * px) ** 2 || 1)
      const f = (large === sweep ? -1 : 1) * Math.sqrt(under)
      const cx = (f * rx * py) / ry, cy = (-f * ry * px) / rx
      const mx = cos * cx - sin * cy + (sx + ex) / 2, my = sin * cx + cos * cy + (sy + ey) / 2
      const from = Math.atan2((py - cy) / ry, (px - cx) / rx), until = Math.atan2((-py - cy) / ry, (-px - cx) / rx)
      let span = until - from
      if (sweep && span < 0) span += 2 * Math.PI
      if (!sweep && span > 0) span -= 2 * Math.PI
      curve((t) => { const a = from + span * t; return [cos * rx * Math.cos(a) - sin * ry * Math.sin(a) + mx, sin * rx * Math.cos(a) + cos * ry * Math.sin(a) + my] })
      last = null
    } else throw new Error(`Path command ${op} is not supported`)
  }
  if (loop.length) loops.push(loop)
  return loops
}

/* ---- measuring ---- */
const edges = (loops) => loops.flatMap((l) => l.map((p, i) => [p, l[(i + 1) % l.length]])).filter(([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-5)
const inside = (piece, [x, y]) => {
  let odd = false
  for (const [a, b] of piece) if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) odd = !odd
  return odd
}
const inPart = (pieces, p) => pieces.some((piece) => inside(piece, p))
const reach = ([x, y], [a, b]) => {
  const dx = b[0] - a[0], dy = b[1] - a[1]
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)))
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy)
}
const samples = (pieces) => pieces.flatMap((piece) => piece.flatMap(([a, b]) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 0.12))
  return Array.from({ length: n }, (_, i) => ({ at: [a[0] + ((b[0] - a[0]) * (i + 0.5)) / n, a[1] + ((b[1] - a[1]) * (i + 0.5)) / n], dir: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }))
}))
/** Distance straight through the shape, counted only where the far side runs roughly parallel. */
function thinnest(pieces) {
  let least = Infinity, where = null
  for (const { at, dir } of samples(pieces)) {
    for (const side of [1, -1]) {
      const n = [-dir[1] * side, dir[0] * side]
      if (!inPart(pieces, [at[0] + n[0] * 0.02, at[1] + n[1] * 0.02]) || inPart(pieces, [at[0] - n[0] * 0.02, at[1] - n[1] * 0.02])) continue
      let hit = Infinity, along = null
      for (const [a, b] of pieces.flat()) {
        const ex = b[0] - a[0], ey = b[1] - a[1], det = n[0] * -ey + n[1] * ex
        if (Math.abs(det) < 1e-9) continue
        const wx = a[0] - at[0], wy = a[1] - at[1]
        const t = (wx * -ey + wy * ex) / det, u = (n[0] * wy - n[1] * wx) / det
        const past = [at[0] + n[0] * (t + 0.02), at[1] + n[1] * (t + 0.02)]
        if (t > 0.05 && t < hit && u >= 0 && u <= 1 && !inPart(pieces, past)) { hit = t; along = [ex / Math.hypot(ex, ey), ey / Math.hypot(ex, ey)] }
      }
      if (along && Math.abs(along[0] * dir[0] + along[1] * dir[1]) > 0.9 && hit < least) { least = hit; where = at }
    }
  }
  return { least, where }
}

const lines = []
let failed = 0
const say = (ok, text) => { if (!ok) failed++; lines.push(`${ok ? " ok " : "FAIL"}  ${text}`) }
const spot = (p) => (p ? ` near ${p.map((v) => v.toFixed(1)).join(", ")}` : "")
const { parts } = icon ?? {}

if (!/^[a-z][a-z0-9-]*$/.test(icon?.name ?? "")) { console.error("Give the icon a name in lower case with dashes, like credit-card."); process.exit(2) }
const ids = new Set(parts.map((p) => p.id))
const lost = parts.find((p) => p.in && !ids.has(p.in))
if (lost) { console.error(`${lost.id} says it lies in "${lost.in}", but no part has that id.`); process.exit(2) }
say(parts.length >= RULES.parts[0] && parts.length <= RULES.parts[1], `${parts.length} parts`)
say([1, 2].every((tone) => parts.some((p) => p.tone === tone)), "has a lit part and a body")

const STEP = 0.12
for (const round of [...new Set([0, chosen, 1])]) {
  const label = `round ${round}`
  const shapes = parts.map((p) => ({ ...p, pieces: draw(p, round).map((d) => edges(flatten(d))) }))
  const all = shapes.filter((s) => !s.in).flatMap((s) => s.pieces.flat(2))
  if (!all.length || shapes.some((s) => s.pieces.flat(3).some((v) => !Number.isFinite(v)))) { say(false, `${label}: a part is empty or has a broken number`); continue }
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1])
  const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const long = Math.max(r - l, b - t), edge = Math.min(l, t, 24 - r, 24 - b)
  say(edge >= RULES.margin - 0.001, `${label}: closest edge is ${edge.toFixed(2)} away (at least ${RULES.margin})`)
  say(long >= RULES.longest[0] && long <= RULES.longest[1], `${label}: longest side ${long.toFixed(1)} (${RULES.longest.join(" to ")})`)

  // Which part shows at each point, and which parts of one tone run into each other without room between them
  const area = new Map(shapes.map((s) => [s.id, 0]))
  const shared = new Map()
  for (let y = STEP / 2; y < 24; y += STEP) {
    for (let x = STEP / 2; x < 24; x += STEP) {
      const here = shapes.filter((s) => inPart(s.pieces, [x, y]) && (!s.in || inPart(shapes.find((h) => h.id === s.in).pieces, [x, y])))
      const top = here.at(-1)
      if (!top) continue
      area.set(top.id, area.get(top.id) + STEP * STEP)
      const under = here.at(-2)
      if (under && under.tone === top.tone && (top.clear ?? 0) < RULES.clear) shared.set(`${top.id} on ${under.id}`, (shared.get(`${top.id} on ${under.id}`) ?? 0) + STEP * STEP)
    }
  }
  const touching = [...shared].filter(([, size]) => size > RULES.melt).map(([pair]) => pair)
  const whole = [...area.values()].reduce((a, v) => a + v, 0)
  const lit = shapes.reduce((a, s) => a + (s.tone === 1 ? area.get(s.id) : 0), 0) / whole
  const hidden = shapes.filter((s) => area.get(s.id) < RULES.seen)
  say(!hidden.length, hidden.length ? `${label}: ${hidden.map((s) => s.id).join(", ")} hardly shows, so leave it out or make it bigger` : `${label}: every part shows`)
  say(!touching.length, touching.length ? `${label}: ${touching.join(", ")} share a tone and melt together. Change the tone, or give the front one clear: 0.7` : `${label}: parts stay apart`)
  say(lit >= RULES.lit[0] && lit <= RULES.lit[1], `${label}: ${Math.round(lit * 100)}% is lit (${RULES.lit.map((v) => v * 100).join(" to ")})`)
  for (const s of shapes) {
    const { least, where } = thinnest(s.pieces)
    say(least >= RULES.thin, `${label}: ${s.id} is ${Number.isFinite(least) ? least.toFixed(2) : "never"} at its thinnest (at least ${RULES.thin})${least < RULES.thin ? spot(where) : ""}`)
  }
}

/* ---- output ---- */
const TONES = [[1, 0.8], [0.58, 0.42], [0.32, 0.2]]
const tidy = (d) => d.replace(/-?\d+\.\d+/g, (n) => String(+Number(n).toFixed(2)))
/** Everything a drawing needs at one roundness: its shape, what it is clipped to, and what the parts in front take away. */
const layers = (round) => parts.map((p, i) => ({
  d: draw(p, round).map(tidy),
  tone: p.tone - 1,
  ...(p.in ? { clip: draw(parts.find((h) => h.id === p.in), round).map(tidy) } : {}),
  // A lit detail covers what it lies on, so the part below stays whole and shows when the detail moves.
  cuts: parts.slice(i + 1).filter((q) => q.clear || q.tone !== 1 || !q.in).map((q) => ({ d: draw(q, round).map(tidy), room: q.clear ?? 0 })),
  ...(p.move ? { move: p.move } : {}),
}))
const AREA = 'x="-2" y="-2" width="28" height="28"'
const svg = (round, size, id) => {
  const list = layers(round)
  const path = (d, more = "") => d.map((v) => `<path fill-rule="evenodd" d="${v}"${more}/>`).join("")
  const defs = TONES.map(([top, bottom], i) => list.some((p) => p.tone === i) ? `<linearGradient id="${id}-${i}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity="${top}"/><stop offset="1" stop-color="currentColor" stop-opacity="${bottom}"/></linearGradient>` : "").join("") +
    list.map((p, i) => (p.clip ? `<clipPath id="${id}-in${i}">${p.clip.map((v) => `<path clip-rule="evenodd" d="${v}"/>`).join("")}</clipPath>` : "") +
      (p.cuts.length ? `<mask id="${id}-cut${i}" maskUnits="userSpaceOnUse" ${AREA}><rect ${AREA} fill="#fff"/>${p.cuts.map((c) => path(c.d, ` fill="#000"${c.room ? ` stroke="#000" stroke-width="${c.room * 2}" stroke-linejoin="round"` : ""}`)).join("")}</mask>` : "")).join("")
  const shown = list.map((p, i) => `<g${p.clip ? ` clip-path="url(#${id}-in${i})"` : ""}><g fill="url(#${id}-${p.tone})"${p.cuts.length ? ` mask="url(#${id}-cut${i})"` : ""}>${path(p.d)}</g></g>`).join("")
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><defs>${defs}</defs>${shown}</svg>`
}

console.log(lines.join("\n"))
if (failed) { console.log(`\nFAIL  ${failed} to fix. No files written.`); process.exit(1) }

const component = icon.name.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("") + "Icon"
if (option("svg")) writeFileSync(option("svg"), svg(chosen, 24, icon.name) + "\n")
if (option("react")) {
  writeFileSync(option("react"), `"use client"

import { useEffect, useId, useRef, type SVGProps } from "react"

type Part = { d: string[]; tone: number; clip?: string[]; cuts: { d: string[]; room: number }[]; move?: { frames: Keyframe[]; duration: number; delay?: number; easing?: string; origin?: string } }
const parts: Part[] = ${JSON.stringify(layers(chosen), null, 2)}
const tones = ${JSON.stringify(TONES)}
const area = { x: -2, y: -2, width: 28, height: 28 }

type Props = SVGProps<SVGSVGElement> & { size?: number | string; title?: string }

export function ${component}({ size = 24, title, ...props }: Props) {
  const id = useId()
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const svg = ref.current
    if (!svg) return
    const trigger = svg.closest("button,a,label") ?? svg
    const play = () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
      const groups = Array.from(svg.querySelectorAll<SVGGElement>("[data-part]"))
      if (groups.some((g) => g.getAnimations().length)) return
      parts.forEach(({ move }, i) => move && groups[i]?.animate(move.frames, { duration: move.duration, delay: move.delay, easing: move.easing ?? "cubic-bezier(.22,1,.36,1)" }))
    }
    const focus = () => trigger.matches(":focus-visible") && play()
    trigger.addEventListener("pointerenter", play)
    trigger.addEventListener("focus", focus)
    return () => {
      trigger.removeEventListener("pointerenter", play)
      trigger.removeEventListener("focus", focus)
    }
  }, [])
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" overflow="visible" role={title ? "img" : undefined} aria-hidden={title ? undefined : true} {...props}>
      {title ? <title>{title}</title> : null}
      <defs>
        {tones.map(([top, bottom], i) => (
          <linearGradient key={i} id={\`\${id}-\${i}\`} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity={top} />
            <stop offset="1" stopColor="currentColor" stopOpacity={bottom} />
          </linearGradient>
        ))}
        {parts.map((part, i) => part.clip && <clipPath key={i} id={\`\${id}-in\${i}\`}>{part.clip.map((d) => <path key={d} d={d} clipRule="evenodd" />)}</clipPath>)}
        {parts.map((part, i) => part.cuts.length > 0 && (
          <mask key={i} id={\`\${id}-cut\${i}\`} maskUnits="userSpaceOnUse" {...area}>
            <rect {...area} fill="#fff" />
            {part.cuts.map((cut, n) => cut.d.map((d) => <path key={\`\${n}\${d}\`} d={d} fill="#000" fillRule="evenodd" stroke={cut.room ? "#000" : undefined} strokeWidth={cut.room * 2} strokeLinejoin="round" />))}
          </mask>
        ))}
      </defs>
      {parts.map((part, i) => (
        <g key={i} data-part="" style={part.move ? { transformBox: "view-box", transformOrigin: part.move.origin } : undefined}>
          <g clipPath={part.clip ? \`url(#\${id}-in\${i})\` : undefined}>
            <g fill={\`url(#\${id}-\${part.tone})\`} mask={part.cuts.length ? \`url(#\${id}-cut\${i})\` : undefined}>
              {part.d.map((d) => <path key={d} d={d} fillRule="evenodd" />)}
            </g>
          </g>
        </g>
      ))}
    </svg>
  )
}
`)
}
if (option("sheet")) {
  let n = 0
  const row = (round) => [16, 20, 24, 32, 48, 96].map((s) => svg(round, s, `i${n++}`)).join("")
  writeFileSync(option("sheet"), `<!doctype html><meta charset="utf-8"><title>${icon.name}</title><style>body{font:14px system-ui;margin:0}section{padding:32px;display:flex;gap:28px;align-items:end}section+section{background:#111;color:#f1f1f1}</style>${[0, 1].map(() => `<section>${row(0)}${row(chosen)}${row(1)}</section>`).join("")}`)
}
console.log(`\nPASS  ${icon.name} follows the rules at every roundness.`)
