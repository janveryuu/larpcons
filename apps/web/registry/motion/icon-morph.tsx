"use client"

import { useEffect, useId, useRef } from "react"
import { animate, useReducedMotion } from "motion/react"

type Point = [x: number, y: number]
const DOTS = 90

/** Reads closed outlines into evenly spaced points. Every part and every hole is its own outline. */
function outlines(paths: string[]): Point[][] {
  const pen = document.createElementNS("http://www.w3.org/2000/svg", "path")
  return paths.flatMap((d) => d.match(/M[^M]+/g) ?? []).map((d) => {
    pen.setAttribute("d", d)
    const long = pen.getTotalLength()
    const points = Array.from({ length: DOTS }, (_, i): Point => { const p = pen.getPointAtLength((i / DOTS) * long); return [p.x, p.y] })
    const area = points.reduce((sum, [x, y], i) => { const [nx, ny] = points[(i + 1) % DOTS]!; return sum + x * ny - nx * y }, 0)
    return area < 0 ? points.reverse() : points
  })
}
const middle = (o: Point[]): Point => [o.reduce((n, p) => n + p[0], 0) / o.length, o.reduce((n, p) => n + p[1], 0) / o.length]
const far = (a: Point, b: Point): number => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2

/** Pairs every outline with the nearest one, then turns it so that points travel as little as possible. */
function pair(from: Point[][], to: Point[][]): [Point[], Point[]][] {
  const left = [...from]
  const pairs = to.map((b): [Point[], Point[]] => {
    const mid = middle(b)
    if (!left.length) {
      // Nothing left to pair with, so it is born out of the closest part.
      const seed = middle([...from].sort((p, q) => far(middle(p), mid) - far(middle(q), mid))[0]!)
      return [b.map(([x, y]) => [seed[0] + (x - mid[0]) * 0.02, seed[1] + (y - mid[1]) * 0.02]), b]
    }
    const at = left.reduce((best, o, i) => (far(middle(o), mid) < far(middle(left[best]!), mid) ? i : best), 0)
    const a = left.splice(at, 1)[0]!, ca = middle(a)
    let turn = 0, least = Infinity
    for (let s = 0; s < DOTS; s++) {
      let sum = 0
      for (let i = 0; i < DOTS; i += 5) { const p = a[(i + s) % DOTS]!, q = b[i]!; sum += (p[0] - ca[0] - q[0] + mid[0]) ** 2 + (p[1] - ca[1] - q[1] + mid[1]) ** 2 }
      if (sum < least) { least = sum; turn = s }
    }
    return [a.map((_, i) => a[(i + turn) % DOTS]!), b]
  })
  // Whatever is left over is swallowed by the closest new part.
  for (const a of left) {
    const mid = middle(a), into = middle([...to].sort((p, q) => far(middle(p), mid) - far(middle(q), mid))[0]!)
    pairs.push([a, a.map(([x, y]) => [into[0] + (x - mid[0]) * 0.02, into[1] + (y - mid[1]) * 0.02])])
  }
  return pairs
}
const draw = (all: Point[][]): string => all.map((o) => `M${o.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join("L")}Z`).join("")

type IconMorphProps = {
  /** The outlines of the icon to show, drawn in a 24 by 24 box */
  paths: string[]
  size?: number
  /** Liquid metal, or the plain colour of the text */
  finish?: "chrome" | "gold" | "flat"
  /** Leave it out if the words beside it already say it */
  label?: string
  className?: string
}
const METAL = {
  chrome: ["#ffffff", "#dfe6ee", "#8d98a8", "#2c333d", "#c4ccd6", "#f7fafc", "#8a94a3"],
  gold: ["#fffbe6", "#ffe08a", "#d9992a", "#6b3f08", "#f3bf4d", "#fff1bd", "#b87a1c"],
}

/** Turns any icon into any other. Change the paths and the shape flows to the new one. */
export function IconMorph({ paths, size = 24, finish = "flat", label, className = "" }: IconMorphProps) {
  const id = useId()
  const still = useReducedMotion()
  const shape = useRef<SVGPathElement>(null)
  // Kept as text while it rests. It is only read into points once it has to move.
  const now = useRef<Point[][] | string | null>(null)
  const key = paths.join("|")
  useEffect(() => {
    if (!now.current || still) { now.current = key; shape.current!.setAttribute("d", key.replaceAll("|", "")); return }
    if (now.current === key) return
    const pairs = pair(typeof now.current === "string" ? outlines(now.current.split("|")) : now.current, outlines(key.split("|")))
    const move = animate(0, 1, {
      type: "spring", stiffness: 130, damping: 15.5,
      onUpdate: (t) => {
        const drawn = pairs.map(([a, b]) => a.map((p, i): Point => [p[0] + (b[i]![0] - p[0]) * t, p[1] + (b[i]![1] - p[1]) * t]))
        now.current = drawn
        shape.current!.setAttribute("d", draw(drawn))
      },
      // The real outline takes over at the end, so it is exactly the icon you asked for.
      onComplete: () => { now.current = key; shape.current!.setAttribute("d", key.replaceAll("|", "")) },
    })
    return () => move.stop()
  }, [key, still])
  const metal = finish === "flat" ? null : METAL[finish]
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={`overflow-visible ${className}`}>
      {metal ? (
        <defs>
          <linearGradient id={`${id}g`} x1="0" y1="1" x2="4" y2="23" gradientUnits="userSpaceOnUse">{metal.map((c, i) => <stop key={i} offset={[0, 0.22, 0.44, 0.53, 0.58, 0.78, 1][i]} stopColor={c} />)}</linearGradient>
          <filter id={`${id}f`} x="-20%" y="-20%" width="140%" height="150%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceAlpha" stdDeviation=".55" result="soft" />
            <feSpecularLighting in="soft" surfaceScale="3.200" specularConstant="1.250" specularExponent="26" lightingColor="#fff" result="spec"><feDistantLight azimuth="236" elevation="46" /></feSpecularLighting>
            <feDiffuseLighting in="soft" surfaceScale="2.600" diffuseConstant="1.080" lightingColor="#fff" result="body"><feDistantLight azimuth="236" elevation="58" /></feDiffuseLighting>
            <feComposite in="SourceGraphic" in2="body" operator="arithmetic" k1="1.150" k2="0" k3="0" k4="0" result="lit" />
            <feComposite in="lit" in2="spec" operator="arithmetic" k2="1" k3=".85" result="hot" />
            <feComposite in="hot" in2="SourceAlpha" operator="in" result="metal" />
            <feDropShadow in="SourceAlpha" dx="0" dy=".9" stdDeviation=".7" floodColor="#000" floodOpacity=".55" result="under" />
            <feMerge><feMergeNode in="under" /><feMergeNode in="metal" /></feMerge>
          </filter>
        </defs>
      ) : null}
      <path ref={shape} d={paths.join("")} fillRule="evenodd" fill={metal ? `url(#${id}g)` : "currentColor"} filter={metal ? `url(#${id}f)` : undefined} />
    </svg>
  )
}
