"use client"

import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { motion, useReducedMotion } from "motion/react"

export type Swatch = { name: string; shades: string[] }

/** Nine paint strips, each from light to dark. Pass your own to replace them. */
export const PAINTS: Swatch[] = [
  { name: "Stone", shades: ["#f3f0e8", "#d8d2c4", "#a9a291", "#6f6a5e", "#38352f"] },
  { name: "Clay", shades: ["#ffe3da", "#f7b09b", "#dc6a4c", "#a53c23", "#5a1c0f"] },
  { name: "Tangerine", shades: ["#ffe6cc", "#ffb870", "#ff7f1f", "#c2540a", "#6b2c04"] },
  { name: "Marigold", shades: ["#fff3c4", "#ffdc66", "#f5b914", "#b07f05", "#5f4303"] },
  { name: "Fern", shades: ["#e8f5cf", "#b7dd7a", "#74b02a", "#457311", "#244008"] },
  { name: "Mint", shades: ["#d3f7e6", "#83e2ba", "#1fb481", "#0c7a57", "#06402f"] },
  { name: "Lagoon", shades: ["#d2f3fa", "#7fd9ec", "#1baacb", "#0b718c", "#053e4f"] },
  { name: "Cobalt", shades: ["#dbe6ff", "#94b4ff", "#3b6cff", "#1f41c4", "#0f2068"] },
  { name: "Peony", shades: ["#ffdfea", "#ff9fc0", "#f04c86", "#ad1f55", "#5d0c2d"] },
]

const channel = (hex: string, at: number): number => {
  const v = parseInt(hex.slice(at, at + 2), 16) / 255
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}
const luminance = (hex: string): number => 0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5)
const contrast = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}
const [WIDE, LONG] = [58, 206]

type SwatchFanProps = {
  value: string
  onValueChange: (hex: string) => void
  swatches?: Swatch[]
  label?: string
  className?: string
}

/** A paint shop's fan deck. Spread it, pick a shade, and see at once whether text can be read on it. */
export function SwatchFan({ value, onValueChange, swatches = PAINTS, label = "Colour", className = "" }: SwatchFanProps) {
  const still = useReducedMotion()
  const [open, setOpen] = useState(false)
  const grid = useRef<HTMLDivElement>(null)
  const strip = Math.max(0, swatches.findIndex((s) => s.shades.includes(value)))
  const shade = Math.max(0, swatches[strip]!.shades.indexOf(value))
  const middle = (swatches.length - 1) / 2
  const step = Math.min(15, 96 / Math.max(1, swatches.length - 1))
  const [white, black] = [contrast(value, "#ffffff"), contrast(value, "#111111")]

  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), 160)
    return () => clearTimeout(timer)
  }, [])

  const pick = (s: number, n: number, focus = false): void => {
    const next = swatches[(s + swatches.length) % swatches.length]!
    const hex = next.shades[Math.min(next.shades.length - 1, Math.max(0, n))]!
    setOpen(true)
    onValueChange(hex)
    if (focus) requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>(`[data-hex="${hex}"]`)?.focus())
  }
  const key = (e: KeyboardEvent): void => {
    const move = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]
    if (!move) return
    e.preventDefault()
    pick(strip + move[0]!, shade + move[1]!, true)
  }

  return (
    <div className={`grid w-[336px] justify-items-center ${className}`}>
      <div ref={grid} role="radiogroup" aria-label={label} onKeyDown={key} className="relative h-[252px] w-full">
        {swatches.map((s, i) => {
          const chosen = i === strip
          const angle = open ? (i - middle) * step : (i - middle) * 0.7
          return (
            <motion.div
              key={s.name}
              initial={false}
              animate={{ rotate: angle, y: 0 }}
              transition={still ? { duration: 0 } : { type: "spring", stiffness: 170, damping: 19, delay: open ? Math.abs(i - middle) * 0.024 : 0 }}
              style={{ width: WIDE, height: LONG, marginLeft: -WIDE / 2, transformOrigin: `50% ${LONG - 16}px`, zIndex: chosen ? 20 : i }}
              className="pointer-events-none absolute top-[38px] left-1/2"
            >
              <motion.div
                initial={false}
                animate={{ y: chosen && open ? -20 : 0 }}
                transition={still ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 24 }}
                className="pointer-events-auto flex h-full flex-col overflow-hidden rounded-[calc(3px+var(--radius)*0.5)] bg-white p-1 pb-9 shadow-[0_1px_3px_#0006,0_8px_18px_-8px_#0008]"
              >
                {s.shades.map((hex, n) => (
                  <button
                    key={hex}
                    type="button"
                    role="radio"
                    data-hex={hex}
                    aria-checked={hex === value}
                    aria-label={`${s.name} ${n + 1}`}
                    tabIndex={hex === value ? 0 : -1}
                    onClick={() => pick(i, n)}
                    style={{ background: hex, color: contrast(hex, "#ffffff") > 4 ? "#fff" : "#111" }}
                    className="relative flex-1 first:rounded-t-[calc(var(--radius)*0.35)] focus-visible:z-1 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current"
                  >
                    {hex === value ? <motion.span layoutId={still ? undefined : "swatch-mark"} className="absolute top-1/2 left-1/2 -mt-[5px] -ml-[5px] size-2.5 rounded-full bg-current" /> : null}
                  </button>
                ))}
              </motion.div>
            </motion.div>
          )
        })}
        <button
          type="button"
          aria-label={open ? "Close the fan" : "Open the fan"}
          onClick={() => setOpen(!open)}
          className="absolute top-[206px] left-1/2 z-30 grid size-11 -translate-x-1/2 place-items-center rounded-full outline-offset-0"
        >
          <span className="size-[22px] rounded-full bg-[radial-gradient(circle_at_35%_28%,#fff,#b9bcc3_42%,#6e7178)] shadow-[0_2px_4px_#0008,inset_0_0_0_1px_#0003]" />
        </button>
      </div>
      <div className="mt-4 flex w-full items-center gap-3 rounded-[calc(var(--radius)*1.3)] border bg-card p-3">
        <span className="size-12 shrink-0 rounded-[calc(var(--radius)*0.8)] shadow-[inset_0_0_0_1px_#0002] transition-colors duration-200" style={{ background: value }} />
        <span className="min-w-0 flex-1 text-[15px] leading-tight"><b className="block font-semibold">{swatches[strip]!.name} {shade + 1}</b><span className="mt-1 block text-[14px] text-muted-foreground uppercase tabular-nums">{value}</span></span>
        {([["#ffffff", white, "White"], ["#111111", black, "Black"]] as const).map(([ink, ratio, name]) => (
          <span key={ink} className={`grid h-12 w-[62px] place-content-center rounded-[calc(var(--radius)*0.8)] text-center text-[13px] leading-tight font-semibold transition-colors duration-200 ${ratio < 4.5 ? "border text-muted-foreground" : ""}`} style={ratio < 4.5 ? undefined : { background: value, color: ink }}>
            <span aria-hidden className={ratio < 4.5 ? "line-through decoration-2" : ""}>Aa</span><span aria-hidden className="tabular-nums">{ratio.toFixed(1)}</span>
            <span className="sr-only">{name} text: {ratio < 4.5 ? "too hard to read" : "easy to read"}, {ratio.toFixed(1)} to 1.</span>
          </span>
        ))}
      </div>
    </div>
  )
}
