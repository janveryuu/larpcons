"use client"

import { useCallback, useEffect, useId, useImperativeHandle, useRef, useState, type DragEvent, type Ref } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

/** From the hopper, up over the top and down into the box. */
const PIPE = "M58 214V96A54 54 0 0 1 112 42H208A54 54 0 0 1 262 96V206"
const RINGS = [[58, 176, 0], [58, 100, 0], [112, 42, 90], [160, 42, 90], [208, 42, 90], [262, 100, 0], [262, 164, 0]] as const

export type TubeHandle = { send: (file: File) => void }
type State = "ready" | "sending" | "done" | "failed"

type AirTubeProps = {
  /** Send the file and report how far it is, from 0 to 1. Reject to bring the capsule back */
  upload: (file: File, report: (progress: number) => void, signal: AbortSignal) => Promise<unknown>
  accept?: string
  /** Largest file in bytes */
  limit?: number
  /** Starts an upload from code */
  ref?: Ref<TubeHandle>
  className?: string
}

const size = (bytes: number): string => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`)

/** Files travel in a capsule through a glass tube. Where the capsule is, is how far the upload is. */
export function AirTube({ upload, accept, limit = 50e6, ref, className = "" }: AirTubeProps) {
  const still = Boolean(useReducedMotion())
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const pipe = useRef<SVGPathElement>(null)
  const capsule = useRef<SVGGElement>(null)
  const air = useRef<SVGGElement>(null)
  const goal = useRef(0)
  const job = useRef<AbortController | null>(null)
  const [state, setState] = useState<State>("ready")
  const [file, setFile] = useState<File | null>(null)
  const [percent, setPercent] = useState(0)
  const [over, setOver] = useState(false)
  const [error, setError] = useState("")

  const send = useCallback((next: File): void => {
    job.current?.abort()
    setFile(next)
    setPercent(0)
    goal.current = 0
    if (next.size > limit) {
      setError(`That file is ${size(next.size)}. The largest is ${size(limit)}.`)
      setState("failed")
      return
    }
    const mine = new AbortController()
    job.current = mine
    setError("")
    setState("sending")
    upload(next, (v) => {
      if (mine.signal.aborted) return
      goal.current = Math.min(1, Math.max(goal.current, v))
      setPercent(Math.round(goal.current * 100))
    }, mine.signal).then(
      () => { if (!mine.signal.aborted) { goal.current = 1; setPercent(100); setState("done") } },
      () => { if (!mine.signal.aborted) { goal.current = 0; setError("It did not arrive. Your file is safe."); setState("failed") } },
    )
  }, [upload, limit])
  useImperativeHandle(ref, () => ({ send }), [send])
  useEffect(() => () => job.current?.abort(), [])

  // The capsule chases the real progress, so uneven uploads still look like one smooth ride.
  useEffect(() => {
    const line = pipe.current!, long = line.getTotalLength()
    let at = state === "done" || state === "failed" ? Number(capsule.current!.dataset.at ?? 0) : 0
    let speed = 0, frame = 0, last = performance.now(), flow = 0
    const tick = (now: number): void => {
      const dt = Math.min(0.04, (now - last) / 1000)
      last = now
      // Waits in the hopper at 0 and rests inside the box at 1.
      const aim = state === "ready" ? 0 : 0.045 + goal.current * 0.955
      if (still) at = aim
      else {
        speed += ((aim - at) * 34 - speed * 11) * dt
        at = Math.min(1, Math.max(0, at + speed * dt))
      }
      const s = at * long, a = line.getPointAtLength(Math.max(0, s - 9)), b = line.getPointAtLength(Math.min(long, s + 9)), p = line.getPointAtLength(s)
      const turn = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
      capsule.current!.dataset.at = String(at)
      capsule.current!.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${turn + 90}) scale(1 ${1 + Math.min(0.12, Math.abs(speed) * 0.08)})`)
      flow -= dt * (state === "sending" ? 320 : 0) + Math.abs(speed) * dt * 260
      air.current!.style.strokeDashoffset = String(flow)
      air.current!.style.opacity = String(still ? 0 : Math.min(0.75, Math.abs(speed) * 1.4 + (state === "sending" ? 0.3 : 0)))
      if (state === "sending" || Math.abs(aim - at) > 0.0005 || Math.abs(speed) > 0.001) frame = requestAnimationFrame(tick)
      else air.current!.style.opacity = "0"
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [state, still, file])

  const drop = (e: DragEvent): void => {
    e.preventDefault()
    setOver(false)
    const next = e.dataTransfer.files[0]
    if (next) send(next)
  }
  const busy = state === "sending"
  const line = state === "ready" ? "Drop a file here" : file?.name ?? ""
  const under = state === "ready" ? `Up to ${size(limit)}` : state === "failed" ? error : state === "done" ? `${size(file!.size)}, sent` : `${percent}% of ${size(file!.size)}`
  return (
    <section
      aria-label="Upload"
      onDragOver={(e) => { e.preventDefault(); setOver(true) }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false) }}
      onDrop={drop}
      className={`relative w-[320px] select-none ${className}`}
    >
      <svg aria-hidden viewBox="0 0 320 262" className="block w-full overflow-visible">
        <defs>
          <linearGradient id={`${id}m`} x1="0" x2="1"><stop stopColor="#6a4310" /><stop offset=".18" stopColor="#d9a441" /><stop offset=".34" stopColor="#fff2c2" /><stop offset=".52" stopColor="#c98d2b" /><stop offset=".82" stopColor="#7d5216" /><stop offset="1" stopColor="#4d300a" /></linearGradient>
          <linearGradient id={`${id}s`} x1="0" x2="1"><stop stopColor="#33373e" /><stop offset=".2" stopColor="#9aa1ac" /><stop offset=".36" stopColor="#fff" /><stop offset=".56" stopColor="#8b919c" /><stop offset="1" stopColor="#2a2d33" /></linearGradient>
          <linearGradient id={`${id}c`} x1="0" x2="1"><stop stopColor="#a3200a" /><stop offset=".26" stopColor="#ff6a3a" /><stop offset=".4" stopColor="#ffc4a3" /><stop offset=".56" stopColor="#f4481c" /><stop offset="1" stopColor="#7c1503" /></linearGradient>
          <linearGradient id={`${id}b`} x1="0" x2="1"><stop stopColor="#23262b" /><stop offset=".12" stopColor="#4a4f58" /><stop offset=".5" stopColor="#33373e" /><stop offset="1" stopColor="#17191d" /></linearGradient>
          <clipPath id={`${id}k`}><path d="M0-60H320V214H0z" /></clipPath>
        </defs>

        {/* The glass. The far wall first, then what is inside, then the near wall. */}
        <path ref={pipe} d={PIPE} fill="none" stroke="currentColor" strokeOpacity=".16" strokeWidth="47" />
        <path d={PIPE} fill="none" stroke="#a8d4ea" strokeOpacity=".07" strokeWidth="43" />
        <g ref={air} fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" style={{ opacity: 0 }}>
          <path d={PIPE} strokeDasharray="26 74 12 96" />
          <path d="M46 214V96A66 66 0 0 1 112 30H208A66 66 0 0 1 274 96V206" strokeDasharray="14 88 34 70" />
          <path d="M71 214V96A41 41 0 0 1 112 55H208A41 41 0 0 1 249 96V206" strokeDasharray="30 102 9 60" />
        </g>

        <g clipPath={`url(#${id}k)`}>
          <g ref={capsule} transform="translate(58 214) rotate(0)">
            <rect x="-17" y="-29" width="34" height="58" rx="10" fill={`url(#${id}c)`} />
            <rect x="-17" y="-13" width="34" height="26" fill="#0003" />
            <rect x="-13" y="-12" width="26" height="24" rx="3" fill="#fffaf0" />
            <path d="M-8-5.500H8M-8 0H8M-8 5.500H2" stroke="#2a2118" strokeWidth="2" strokeLinecap="round" opacity=".7" />
            {[-18, 18].map((y) => <rect key={y} x="-19.500" y={y - 4} width="39" height="8" rx="3" fill={`url(#${id}m)`} />)}
            <rect x="-9" y="-28" width="3.500" height="56" rx="1.700" fill="#fff" opacity=".45" />
          </g>
        </g>

        {/* Reflections sit on the near wall, so the capsule passes under them. */}
        <path d={PIPE} fill="none" stroke="#fff" strokeOpacity=".34" strokeWidth="47" style={{ mask: `url(#${id}e)` }} />
        <mask id={`${id}e`} maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="262"><path d={PIPE} fill="none" stroke="#fff" strokeWidth="47" /><path d={PIPE} fill="none" stroke="#000" strokeWidth="43.500" /></mask>
        <path d="M44 206V96A68 68 0 0 1 112 28H208" fill="none" stroke="#fff" strokeOpacity=".62" strokeWidth="4" strokeLinecap="round" />
        <path d="M222 30.500A68 68 0 0 1 275 82" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="4" strokeLinecap="round" />
        <path d="M72 200V98A40 40 0 0 1 112 58H206A40 40 0 0 1 246 98V200" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="7" />
        {RINGS.map(([x, y, r]) => (
          <g key={`${x}${y}`} transform={`translate(${x} ${y}) rotate(${r})`}><rect x="-27" y="-6" width="54" height="12" rx="3.500" fill={`url(#${id}m)`} /><path d="M-26-2.500H26" stroke="#fff" strokeOpacity=".35" /><path d="M-26 3H26" stroke="#000" strokeOpacity=".28" /></g>
        ))}

        {/* The hopper you drop into, and the box it lands in */}
        <motion.g initial={false} animate={{ y: over ? -5 : 0 }} transition={{ type: "spring", stiffness: 420, damping: 18 }}>
          <path d="M20 206H96L87 236a7 7 0 0 1-6.700 5H35.700a7 7 0 0 1-6.700-5z" fill={`url(#${id}s)`} />
          <rect x="14" y="200" width="88" height="11" rx="5" fill={`url(#${id}s)`} /><path d="M17 203.500H99" stroke="#fff" strokeOpacity=".7" />
        </motion.g>
        <rect x="214" y="200" width="96" height="58" rx="9" fill={`url(#${id}b)`} /><path d="M218 201.500H306" stroke="#fff" strokeOpacity=".35" strokeWidth="1.500" />
        <rect x="230" y="196" width="64" height="9" rx="4" fill={`url(#${id}m)`} />
        <rect x="226" y="218" width="72" height="28" rx="6" fill="#0a0b0d" />
        <text x="262" y="237.500" textAnchor="middle" fontSize="15" fontWeight="600" fill={state === "done" ? "#53f2a0" : state === "failed" ? "#ff8a66" : "#ffb35c"} style={{ fontVariantNumeric: "tabular-nums" }}>{state === "ready" ? "Ready" : state === "done" ? "Here" : state === "failed" ? "Empty" : `${percent}%`}</text>
      </svg>

      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="grid min-w-0 flex-1 [&>*]:[grid-area:1/1]">
          <AnimatePresence initial={false}>
            <motion.div key={`${state}${file?.name ?? ""}`} initial={{ opacity: 0, y: still ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} className="min-w-0">
              <p className="truncate text-[15px] leading-5 font-semibold">{line}</p>
              <p className="text-[14px] leading-5 text-muted-foreground tabular-nums">{under}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <button
          type="button"
          onClick={() => {
            if (busy) { job.current?.abort(); goal.current = 0; setPercent(0); setState("ready") }
            else if (state === "failed" && file && file.size <= limit) send(file)
            else input.current!.click()
          }}
          className="min-h-11 shrink-0 rounded-[calc(var(--radius)*1.200)] bg-foreground px-4 text-[15px] font-semibold text-background outline-offset-3 transition-[scale] duration-150 ease-out active:scale-[0.97]"
        >
          {busy ? "Cancel" : state === "failed" && file && file.size <= limit ? "Try again" : state === "ready" ? "Choose" : "Send another"}
        </button>
      </div>
      <input ref={input} type="file" accept={accept} aria-label="Choose a file" tabIndex={-1} onChange={(e) => { const next = e.target.files?.[0]; e.target.value = ""; if (next) send(next) }} className="sr-only" />
      <p role="status" className="sr-only">{state === "done" ? `${file?.name} was sent` : state === "failed" ? error : busy ? `Sending ${file?.name}` : ""}</p>
    </section>
  )
}
