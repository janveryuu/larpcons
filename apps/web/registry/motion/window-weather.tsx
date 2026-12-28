"use client"

import { useEffect, useRef, useState, type PointerEvent } from "react"
import { motion, useReducedMotion } from "motion/react"

export type Weather = "rain" | "snow" | "sun" | "fog"
export type WeatherDay = { id: string; label: string; weather: Weather; temp: number }

const DAYS: WeatherDay[] = [
  { id: "today", label: "Today", weather: "rain", temp: 9 },
  { id: "tue", label: "Tue", weather: "snow", temp: -2 },
  { id: "wed", label: "Wed", weather: "sun", temp: 24 },
  { id: "thu", label: "Thu", weather: "fog", temp: 11 },
]
const SAY: Record<Weather, string> = { rain: "Rain", snow: "Snow", sun: "Sunny", fog: "Fog" }
const W = 276
const H = 292

// Sky top, sky bottom, far hill, middle hill, near hill, trees. Then how much rain, snow, sun, cloud and mist.
const SCENES: Record<Weather, { sky: number[]; much: number[] }> = {
  rain: { sky: [0x23485c, 0x7fa0a4, 0x3f6a70, 0x27504f, 0x12312f, 0x0d2928], much: [1, 0, 0, 1, 0.25] },
  snow: { sky: [0x16305e, 0x7d9fcb, 0x86a3c6, 0xb9cde3, 0xeef4fa, 0x2d4d68], much: [0, 1, 0, 0.6, 0.15] },
  sun: { sky: [0x0f78e6, 0x6fcbfa, 0x5dbb8a, 0x2f9a58, 0x147040, 0x0e5a34], much: [0, 0, 1, 0.35, 0] },
  fog: { sky: [0x6f8f92, 0xc6cdbf, 0x9fb1a8, 0x6f8d83, 0x36574f, 0x44625a], much: [0, 0, 0, 0.5, 1] },
}
// Digits as one stroke each, the way a finger writes them. Every one sits in a box of 50 by 80.
const STROKES: Record<string, string> = {
  "0": "M26 4C8 4 4 24 4 42S10 78 26 78 47 60 47 40 42 4 26 4Z", "1": "M8 22 27 4V78", "2": "M6 20C8 6 22 2 32 5S47 22 38 36 14 64 5 76H46",
  "3": "M7 10C18 0 42 2 41 20S26 38 19 38C33 36 46 42 45 58S18 84 4 68", "4": "M34 78V4L4 54H48", "5": "M42 5H13L9 36C22 26 45 32 45 53S20 86 4 70",
  "6": "M38 6C20 10 6 30 5 52S17 79 28 78 46 66 45 54 31 32 20 37 6 50 6 58", "7": "M5 6H46C34 26 24 50 19 78", "8": "M25 38C8 32 6 6 25 5S45 31 25 38 1 76 25 77 47 45 25 38Z",
  "9": "M42 22C40 6 10 0 7 22S35 48 42 24C43 44 40 64 28 78", "-": "M4 42H30", "°": "M12 2A9 9 0 1 0 12.100 2Z",
}
const WIDE: Record<string, number> = { "1": 42, "-": 42, "°": 24 }

const rgb = (hex: number): number[] => [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255]
const css = (c: number[], a = 1): string => `rgba(${c[0]! | 0},${c[1]! | 0},${c[2]! | 0},${a})`
const sheet = (w: number, h: number): CanvasRenderingContext2D => {
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  return c.getContext("2d")!
}

type Pane = { show: (day: WeatherDay) => void; wipe: (x: number, y: number, fresh: boolean) => void; run: (on: boolean) => void; stop: () => void }

/** The view, the fog on the glass and the drops on it. Three small canvases, one of them on screen. */
function pane(canvas: HTMLCanvasElement, first: WeatherDay, calm: boolean): Pane {
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = W * dpr
  canvas.height = H * dpr
  const out = canvas.getContext("2d")!
  const view = sheet(W * dpr, H * dpr), half = sheet(138, 146), small = sheet(69, 73), tiny = sheet(35, 37), mask = sheet(W, H), fog = sheet(W, H)
  view.scale(dpr, dpr)
  const sky = SCENES[first.weather].sky.map(rgb)
  const much = [...SCENES[first.weather].much]
  let day = first, written = 0, time = 0, haze = 0, frame = 0, last = 0, on = false, hand = { x: 0, y: 0 }
  let ink: { path: Path2D; length: number; x: number; from: number }[] = []
  let total = 1
  const flakes = Array.from({ length: 110 }, (_, i) => ({ x: (i * 97.3) % W, y: (i * 53.7) % H, z: 0.35 + ((i * 31) % 65) / 100 }))
  const drops = Array.from({ length: 26 }, (_, i) => ({ x: (i * 71.7) % W, y: (i * 113.3) % H, r: 1.4 + ((i * 7) % 5) * 0.55, v: 0, wait: (i * 0.77) % 6 }))
  mask.fillStyle = "#fff"
  mask.fillRect(0, 0, W, H)

  const spell = (d: WeatherDay): void => {
    const marks = [...String(d.temp), "°"]
    const width = marks.reduce((sum, m) => sum + (WIDE[m] ?? 58), 0) * 1.16
    let x = (W - width) / 2 + 6
    total = 0
    ink = marks.map((m) => {
      const line = document.createElementNS("http://www.w3.org/2000/svg", "path")
      line.setAttribute("d", STROKES[m]!)
      const mark = { path: new Path2D(STROKES[m]), length: line.getTotalLength(), x, from: total }
      total += mark.length
      x += (WIDE[m] ?? 58) * 1.16
      return mark
    })
  }
  const write = (): void => {
    mask.globalCompositeOperation = "destination-out"
    mask.lineCap = mask.lineJoin = "round"
    const done = Math.max(0, written) * total
    ink.forEach((m, i) => {
      const long = Math.min(m.length, done - m.from)
      if (long <= 0) return
      mask.save()
      mask.translate(m.x, 78)
      mask.scale(1.16, 1.16)
      mask.setLineDash([long, 999])
      mask.lineWidth = 9.500
      mask.stroke(m.path)
      mask.setLineDash([])
      // Water gathers under each digit and runs down a little.
      const run = Math.max(0, written - 1) * (16 + ((i * 17) % 22))
      if (run > 1 && m.length > 80) {
        mask.lineWidth = 3
        mask.beginPath()
        mask.moveTo(12 + ((i * 23) % 24), 76)
        mask.lineTo(12 + ((i * 23) % 24), 78 + run)
        mask.stroke()
      }
      mask.restore()
    })
    mask.globalCompositeOperation = "source-over"
  }
  const hill = (base: number, size: number, shift: number, color: string): void => {
    view.fillStyle = color
    view.beginPath()
    view.moveTo(0, H)
    for (let x = 0; x <= W; x += 6) view.lineTo(x, base - Math.sin(x / 47 + shift) * size - Math.sin(x / 21 + shift * 2.3) * size * 0.28)
    view.lineTo(W, H)
    view.fill()
  }
  const paint = (): void => {
    const [rain, snow, sun, cloud, mist] = much as [number, number, number, number, number]
    const air = view.createLinearGradient(0, 0, 0, H * 0.8)
    air.addColorStop(0, css(sky[0]!))
    air.addColorStop(1, css(sky[1]!))
    view.fillStyle = air
    view.fillRect(0, 0, W, H)
    if (sun > 0.01) {
      const y = 250 - sun * 188
      const glow = view.createRadialGradient(206, y, 8, 206, y, 120)
      glow.addColorStop(0, `rgba(255,236,150,${0.85 * sun})`)
      glow.addColorStop(1, "rgba(255,236,150,0)")
      view.fillStyle = glow
      view.fillRect(0, 0, W, H)
      view.fillStyle = "#ffd23f"
      view.beginPath()
      view.arc(206, y, 25, 0, 7)
      view.fill()
    }
    view.fillStyle = rain > 0.5 ? `rgba(38,66,78,${0.72 * cloud})` : `rgba(255,255,255,${0.78 * cloud})`
    for (let i = 0; i < 3; i++) {
      const x = ((i * 128 + time * (5 + i * 2)) % (W + 150)) - 75, y = 46 + ((i * 37) % 60)
      view.beginPath()
      view.ellipse(x, y, 46, 13, 0, 0, 7)
      view.ellipse(x - 12, y - 11, 21, 17, 0, 0, 7)
      view.ellipse(x + 15, y - 8, 17, 13, 0, 0, 7)
      view.fill()
    }
    hill(186, 15, 1.2, css(sky[2]!))
    hill(214, 13, 3.4, css(sky[3]!))
    // A house with somebody home.
    view.fillStyle = "#c8402f"
    view.beginPath()
    view.moveTo(60, 196)
    view.lineTo(81, 177)
    view.lineTo(102, 196)
    view.fill()
    view.fillStyle = "#f3e7cf"
    view.fillRect(64, 196, 34, 30)
    view.fillStyle = sun > 0.5 ? "#4f7d8d" : "#ffb52e"
    view.fillRect(71, 203, 8, 9)
    view.fillRect(84, 203, 8, 9)
    for (const [x, y, s] of [[34, 226, 1], [118, 224, 0.8], [226, 232, 1.25], [204, 236, 0.85]] as const) {
      view.fillStyle = css(sky[5]!)
      view.beginPath()
      view.moveTo(x, y - 46 * s)
      view.lineTo(x + 14 * s, y + 6)
      view.lineTo(x - 14 * s, y + 6)
      view.fill()
    }
    hill(246, 11, 5.6, css(sky[4]!))
    if (mist > 0.01) for (let i = 0; i < 4; i++) {
      const y = 128 + i * 36, x = Math.sin(time * 0.16 + i * 1.9) * 60 + W / 2
      const bank = view.createRadialGradient(x, y / 0.22, 10, x, y / 0.22, 190)
      bank.addColorStop(0, `rgba(226,231,222,${0.74 * mist})`)
      bank.addColorStop(1, "rgba(226,231,222,0)")
      view.save()
      view.scale(1, 0.22)
      view.fillStyle = bank
      view.fillRect(0, 0, W, H / 0.22)
      view.restore()
    }
    if (rain > 0.01) {
      view.strokeStyle = `rgba(222,240,246,${0.5 * rain})`
      view.lineWidth = 1.1
      view.beginPath()
      for (const f of flakes) {
        const y = (f.y + time * 620 * f.z) % (H + 30) - 20, x = (f.x + y * 0.12) % W
        view.moveTo(x, y)
        view.lineTo(x - 2.400, y - 17 * f.z)
      }
      view.stroke()
    }
    if (snow > 0.01) {
      view.fillStyle = `rgba(255,255,255,${0.95 * snow})`
      view.beginPath()
      for (const f of flakes) {
        const y = (f.y + time * 44 * f.z) % (H + 12) - 6, x = (f.x + Math.sin(time * 0.9 * f.z + f.y) * 12 + W) % W
        view.moveTo(x + 3 * f.z, y)
        view.arc(x, y, 3 * f.z, 0, 7)
      }
      view.fill()
    }

    out.setTransform(1, 0, 0, 1, 0, 0)
    out.drawImage(view.canvas, 0, 0)
    // Clear glass is a little darker than fogged glass, so the number reads on a bright day too.
    out.fillStyle = `rgba(3,38,82,${0.1 + sun * 0.2})`
    out.fillRect(0, 0, canvas.width, canvas.height)
    // Fog is the same view, made tiny and stretched again, wherever nobody has wiped.
    half.drawImage(view.canvas, 0, 0, 138, 146)
    small.drawImage(half.canvas, 0, 0, 69, 73)
    tiny.drawImage(small.canvas, 0, 0, 35, 37)
    // Four copies, each a little to one side, so no square of the tiny picture shows.
    for (let i = 0; i < 4; i++) {
      half.globalAlpha = 1 / (i + 1)
      half.drawImage(tiny.canvas, i % 2 ? 2 : -2, i > 1 ? 2 : -2, 138, 146)
    }
    half.globalAlpha = 1
    fog.globalCompositeOperation = "copy"
    fog.drawImage(mask.canvas, 0, 0)
    fog.globalCompositeOperation = "source-in"
    fog.drawImage(half.canvas, 0, 0, W, H)
    fog.globalCompositeOperation = "source-atop"
    fog.fillStyle = "rgba(238,246,248,.54)"
    fog.fillRect(0, 0, W, H)
    out.scale(dpr, dpr)
    out.globalAlpha = 0.97
    out.drawImage(fog.canvas, 0, 0, W, H)
    out.globalAlpha = Math.min(1, rain + 0.3)
    for (const d of drops) {
      out.fillStyle = "rgba(12,34,42,.34)"
      out.beginPath()
      out.ellipse(d.x, d.y, d.r, d.r * (1.1 + d.v / 160), 0, 0, 7)
      out.fill()
      out.fillStyle = "rgba(255,255,255,.85)"
      out.beginPath()
      out.arc(d.x - d.r * 0.3, d.y - d.r * 0.4, d.r * 0.36, 0, 7)
      out.fill()
    }
    out.globalAlpha = 1
  }
  const step = (now: number): void => {
    const dt = Math.min(0.04, (now - last) / 1000 || 0.016)
    last = now
    time += dt
    const to = SCENES[day.weather], ease = 1 - Math.exp(-dt * 4.2)
    sky.forEach((c, i) => rgb(to.sky[i]!).forEach((v, k) => { c[k]! += (v - c[k]!) * ease }))
    much.forEach((v, i) => { much[i] = v + (to.much[i]! - v) * ease })
    written = Math.min(2, written + dt * (written < 1 ? 1.05 : 0.4))
    mask.globalCompositeOperation = "destination-out"
    for (const d of drops) {
      if ((d.wait -= dt) > 0 || much[0]! < 0.5) continue
      d.v = Math.min(150, d.v + dt * 190)
      d.y += d.v * dt
      d.x += Math.sin(d.y / 9 + d.r * 9) * dt * 9
      mask.beginPath()
      mask.arc(d.x, d.y, d.r * 0.9, 0, 7)
      mask.fill()
      if (d.y > H + 8) Object.assign(d, { x: (d.x * 7.3 + 41) % W, y: (d.x * 3.7) % (H * 0.5), v: 0, wait: 1 + (d.x % 7) })
    }
    mask.globalCompositeOperation = "source-over"
    // The glass fogs up again, in steps large enough for 8-bit alpha.
    if ((haze += dt) > (written < 0 ? 0.03 : 0.14)) {
      haze = 0
      mask.fillStyle = `rgba(255,255,255,${written < 0 ? 0.5 : 0.028})`
      mask.fillRect(0, 0, W, H)
    }
    write()
    paint()
    frame = on ? requestAnimationFrame(step) : 0
  }
  const settle = (): void => {
    const to = SCENES[day.weather]
    to.sky.forEach((c, i) => { sky[i] = rgb(c) })
    to.much.forEach((v, i) => { much[i] = v })
    written = 1.8
    write()
    paint()
  }
  spell(first)
  if (calm) settle()
  else {
    written = 1.8
    write()
    paint()
  }
  return {
    show: (next) => {
      if (next === day) return
      day = next
      spell(next)
      // First the old number fogs over, then the new one is written.
      written = -0.4
      if (!on) {
        mask.fillStyle = "#fff"
        mask.fillRect(0, 0, W, H)
        settle()
      }
    },
    wipe: (x, y, fresh) => {
      if (fresh) hand = { x, y }
      mask.globalCompositeOperation = "destination-out"
      mask.lineCap = "round"
      mask.lineWidth = 30
      mask.beginPath()
      mask.moveTo(hand.x, hand.y)
      mask.lineTo(x + 0.01, y)
      mask.stroke()
      mask.globalCompositeOperation = "source-over"
      hand = { x, y }
      if (!on) paint()
    },
    run: (go) => {
      on = go
      if (go && !frame) {
        last = performance.now()
        frame = requestAnimationFrame(step)
      }
    },
    stop: () => { on = false; cancelAnimationFrame(frame) },
  }
}

function Sign({ weather }: { weather: Weather }) {
  const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const }
  if (weather === "sun") return <svg viewBox="0 0 24 24" className="size-6" aria-hidden><circle cx="12" cy="12" r="4.500" fill="#ffb300" /><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400" {...line} stroke="#e08a00" /></svg>
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
      <path d="M7 15.500a4 4 0 0 1-.4-8A5.500 5.500 0 0 1 17 8.200a3.700 3.700 0 0 1 0 7.300Z" fill={weather === "fog" ? "#a9b3ae" : "#7f97a3"} />
      {weather === "rain" ? <path d="M8 18.500l-1 2.500M12.500 18.500l-1 2.500M17 18.500l-1 2.500" {...line} stroke="#1f7ae0" /> : weather === "snow" ? <path d="M7.500 19.500v.01M12 21v.01M16.500 19.500v.01" {...line} stroke="#4aa3e8" strokeWidth="3" /> : <path d="M5 18.500h11M8 21.500h11" {...line} stroke="#7e8b85" />}
    </svg>
  )
}

type WindowWeatherProps = {
  /** Up to four days. The first is open at the start */
  days?: WeatherDay[]
  defaultDay?: string
  onDayChange?: (id: string) => void
  /** Paint of the window frame */
  color?: string
  /** Names the place */
  label?: string
  className?: string
}

/** The forecast, written with a finger on a fogged window. Wipe the glass to see outside. */
export function WindowWeather({ days = DAYS, defaultDay, onDayChange, color = "#1b6a58", label = "Weather", className = "" }: WindowWeatherProps) {
  const still = useReducedMotion()
  const canvas = useRef<HTMLCanvasElement>(null)
  const glass = useRef<Pane | null>(null)
  const list = days.slice(0, 4)
  const [open, setOpen] = useState(defaultDay ?? list[0]!.id)
  const [held, setHeld] = useState(false)
  const day = list.find((d) => d.id === open) ?? list[0]!
  const first = useRef(day)

  useEffect(() => {
    const p = pane(canvas.current!, first.current, Boolean(still))
    glass.current = p
    return () => { p.stop(); glass.current = null }
  }, [still])
  useEffect(() => { first.current = day; glass.current?.show(day) }, [day])
  // Weather only runs while somebody can see it.
  useEffect(() => {
    if (still || held) { glass.current?.run(false); return }
    const seen = new IntersectionObserver(([e]) => glass.current?.run(e!.isIntersecting))
    seen.observe(canvas.current!)
    return () => seen.disconnect()
  }, [still, held])

  const wipe = (e: PointerEvent<HTMLCanvasElement>, fresh: boolean): void => {
    const box = e.currentTarget.getBoundingClientRect()
    glass.current?.wipe(((e.clientX - box.left) / box.width) * W, ((e.clientY - box.top) / box.height) * H, fresh)
  }
  return (
    <section aria-label={label} className={`w-[324px] select-none ${className}`}>
      <div className="relative mx-3 rounded-t-[calc(var(--radius)*0.8)] p-3 pb-0 shadow-[inset_0_2px_0_#ffffff45,inset_2px_0_0_#ffffff1f,inset_-2px_0_0_#0003,0_24px_40px_-24px_#0009]" style={{ background: color }}>
        <div className="relative overflow-hidden rounded-t-[calc(var(--radius)*0.35)] shadow-[0_0_0_2px_#0004]">
          <canvas ref={canvas} role="img" aria-label={`${day.label}: ${SAY[day.weather]}, ${day.temp} degrees`} className="block aspect-[276/292] w-full touch-pan-y bg-[#b9c8c9]" onPointerEnter={(e) => wipe(e, true)} onPointerDown={(e) => wipe(e, true)} onPointerMove={(e) => wipe(e, false)} />
          <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_10px_16px_-8px_#0007,inset_7px_0_10px_-8px_#0006]" />
        </div>
        {(
          <button type="button" aria-pressed={held} aria-label="Hold the weather still" onClick={() => setHeld(!held)} className="absolute top-1/2 -right-[17px] grid motion-reduce:hidden size-11 -translate-y-1/2 place-items-center rounded-full">
            <motion.svg viewBox="0 0 44 44" className="size-11 drop-shadow-[0_3px_3px_#0006]" initial={false} animate={{ rotate: held ? 90 : 0 }} transition={{ type: "spring", stiffness: 420, damping: 22 }} aria-hidden>
              <rect x="17.500" y="8" width="9" height="28" rx="4.500" fill="#d9a441" /><path d="M20 12v18" stroke="#fff3c9" strokeWidth="2" strokeLinecap="round" /><circle cx="22" cy="31" r="2" fill="#7a5310" />
            </motion.svg>
          </button>
        )}
      </div>
      <div role="group" aria-label="Day" className="relative grid rounded-[calc(var(--radius)*0.5)] bg-[#f4ecdc] p-1 text-[#2a2115] shadow-[inset_0_2px_0_#fff,inset_0_-5px_0_#d8c7a4,0_18px_24px_-14px_#0009]" style={{ gridTemplateColumns: `repeat(${list.length},1fr)` }}>
        {list.map((d) => (
          <button key={d.id} type="button" aria-pressed={d.id === day.id} onClick={() => { setOpen(d.id); onDayChange?.(d.id) }} className="relative grid justify-items-center gap-0.5 rounded-[calc(var(--radius)*0.4)] pt-2 pb-3 text-[13.5px] leading-tight font-medium transition-[scale] duration-150 focus-visible:outline-[#2a2115] active:scale-95">
            {d.id === day.id ? <motion.span layoutId={`${label}-day`} className="absolute inset-0 bottom-1 rounded-[inherit] bg-[#fff] shadow-[0_1px_3px_#5a431533]" transition={still ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 36 }} /> : null}
            <span className="relative"><Sign weather={d.weather} /></span>
            <span className="relative">{d.label}</span>
            <span className="relative font-semibold tabular-nums">{String(d.temp).replace("-", "−")}°<span className="sr-only"> {SAY[d.weather]}</span></span>
          </button>
        ))}
      </div>
    </section>
  )
}
