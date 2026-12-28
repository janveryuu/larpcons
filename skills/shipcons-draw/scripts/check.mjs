#!/usr/bin/env node
/**
 * Measures a drawing against the rules of the set, then writes the files.
 * node check.mjs <file.icon.mjs> [--svg out.svg] [--react out.tsx] [--sheet out.html] [--round 0.6]
 */
import { writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"

const RULES = { gap: 1.35, slack: 0.12, thin: 1.2, margin: 0.4, longest: [17, 23], parts: [2, 5] }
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

if (!/^[a-z][a-z0-9-]*$/.test(icon?.name ?? "")) { console.error("Give the icon a name in lower case with dashes, like credit-card."); process.exit(2) }
say(icon.parts.length >= RULES.parts[0] && icon.parts.length <= RULES.parts[1], `${icon.parts.length} parts`)
say(icon.parts.some((p) => p.tone === 1) && icon.parts.some((p) => p.tone === 2), "has a front part and a back part")

for (const round of [...new Set([0, chosen, 1])]) {
  const label = `round ${round}`
  const shapes = icon.parts.map((p) => ({ id: p.id, pieces: draw(p, round).map((d) => edges(flatten(d))) }))
  const all = shapes.flatMap((s) => s.pieces.flat(2))
  if (!all.length || all.some((p) => p.some((v) => !Number.isFinite(v)))) { say(false, `${label}: a part is empty or has a broken number`); continue }
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1])
  const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const long = Math.max(r - l, b - t)
  say(Math.min(l, t, 24 - r, 24 - b) >= RULES.margin - 0.001, `${label}: closest edge is ${Math.min(l, t, 24 - r, 24 - b).toFixed(2)} away (at least ${RULES.margin})`)
  say(long >= RULES.longest[0] && long <= RULES.longest[1], `${label}: longest side ${long.toFixed(1)} (${RULES.longest.join(" to ")})`)
  shapes.forEach((a, i) => shapes.slice(i + 1).forEach((c) => {
    const far = [], pa = samples(a.pieces), pc = samples(c.pieces)
    if (pa.some((s) => inPart(c.pieces, s.at)) || pc.some((s) => inPart(a.pieces, s.at))) return say(false, `${label}: ${a.id} overlaps ${c.id}`)
    for (const s of pa) far.push([Math.min(...c.pieces.flat().map((e) => reach(s.at, e))), s.at])
    const [gap, at] = far.reduce((m, v) => (v[0] < m[0] ? v : m))
    if (gap > 3) return
    say(gap >= RULES.gap - RULES.slack && (gap <= RULES.gap + RULES.slack || gap > 1.9), `${label}: gap ${a.id} to ${c.id} is ${gap.toFixed(2)} (${RULES.gap})${Math.abs(gap - RULES.gap) > RULES.slack ? spot(at) : ""}`)
  }))
  for (const s of shapes) {
    const { least, where } = thinnest(s.pieces)
    say(least >= RULES.thin, `${label}: ${s.id} is ${Number.isFinite(least) ? least.toFixed(2) : "never"} at its thinnest (at least ${RULES.thin})${least < RULES.thin ? spot(where) : ""}`)
  }
}

/* ---- output ---- */
const tidy = (d) => d.replace(/-?\d+\.\d+/g, (n) => String(+Number(n).toFixed(2)))
const svg = (round, duo, size = 24) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor">` +
  icon.parts.map((p) => {
    const paths = draw(p, round).map((d) => `<path fill-rule="evenodd" d="${tidy(d)}"/>`)
    const dim = duo && p.tone === 2 ? ' opacity=".38"' : ""
    return dim && paths.length === 1 ? paths[0].replace("<path", `<path${dim}`) : dim ? `<g${dim}>${paths.join("")}</g>` : paths.join("")
  }).join("") + "</svg>"

console.log(lines.join("\n"))
if (failed) { console.log(`\nFAIL  ${failed} to fix. No files written.`); process.exit(1) }

const component = icon.name.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("") + "Icon"
if (option("svg")) writeFileSync(option("svg"), svg(chosen, true) + "\n")
if (option("react")) {
  const parts = icon.parts.map((p) => ({ d: draw(p, chosen).map(tidy), ...(p.tone === 2 ? { back: true } : {}), ...(p.move ? { move: p.move } : {}) }))
  writeFileSync(option("react"), `"use client"

import { useEffect, useRef, type SVGProps } from "react"

type Part = { d: string[]; back?: boolean; move?: { frames: Keyframe[]; duration: number; delay?: number; easing?: string; origin?: string } }
const parts: Part[] = ${JSON.stringify(parts, null, 2)}

type Props = SVGProps<SVGSVGElement> & { size?: number | string; variant?: "duo" | "cut"; title?: string }

export function ${component}({ size = 24, variant = "duo", title, ...props }: Props) {
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const svg = ref.current
    if (!svg) return
    const trigger = svg.closest("button,a,label") ?? svg
    const play = () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
      const groups = Array.from(svg.querySelectorAll<SVGGElement>("g"))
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
      {parts.map((part, i) => (
        <g key={i} opacity={part.back && variant === "duo" ? 0.38 : undefined} style={part.move ? { transformBox: "view-box", transformOrigin: part.move.origin } : undefined}>
          {part.d.map((d) => <path key={d} d={d} fillRule="evenodd" />)}
        </g>
      ))}
    </svg>
  )
}
`)
}
if (option("sheet")) {
  const row = (round) => [16, 20, 24, 32, 48, 96].map((s) => svg(round, true, s)).join("") + svg(round, false, 96)
  writeFileSync(option("sheet"), `<!doctype html><meta charset="utf-8"><title>${icon.name}</title><style>body{font:14px system-ui;margin:0}section{padding:32px;display:flex;gap:28px;align-items:end}section+section{background:#111;color:#f1f1f1}</style>${[0, 1].map(() => `<section>${row(0)}${row(chosen)}${row(1)}</section>`).join("")}`)
}
console.log(`\nPASS  ${icon.name} follows the rules at every roundness.`)
