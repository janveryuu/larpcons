"use client"

import { useEffect, useId, useRef, useState, type CSSProperties } from "react"
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react"

const HUB = 17
const FULL = 47
const clock = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`

function Reel({ x, tape, turn }: { x: number; tape: MotionValue<number>; turn: MotionValue<number> }) {
  return (
    <g>
      <motion.circle cx={x} cy="84" r={tape} className="fill-primary" />
      <motion.g style={{ rotate: turn }}>
        <circle cx={x} cy="84" r="14.5" className="fill-primary-foreground" />
        <circle cx={x} cy="84" r="9.5" className="fill-primary" />
        {[0, 60, 120, 180, 240, 300].map((a) => <rect key={a} x={x - 1.6} y="73.5" width="3.2" height="6" rx="1" transform={`rotate(${a} ${x} 84)`} className="fill-primary-foreground" />)}
      </motion.g>
    </g>
  )
}

type CassetteProps = {
  /** Audio file, or a function that makes one when it is first played */
  src: string | (() => string | Promise<string>)
  title: string
  /** Second line on the label */
  note?: string
  className?: string
}

/** An audio player whose tape really moves from one reel to the other. */
export function Cassette({ src, title, note, className = "" }: CassetteProps) {
  const audio = useRef<HTMLAudioElement>(null)
  const made = useRef<string>(undefined)
  const clip = useId()
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [length, setLength] = useState(0)
  const [failed, setFailed] = useState(false)
  const still = useReducedMotion()
  const at = useMotionValue(0)
  const left = useTransform(at, (p) => Math.sqrt(HUB ** 2 + (FULL ** 2 - HUB ** 2) * (1 - p)))
  const right = useTransform(at, (p) => Math.sqrt(HUB ** 2 + (FULL ** 2 - HUB ** 2) * p))
  const turnLeft = useMotionValue(0)
  const turnRight = useMotionValue(20)
  const wasAt = useRef(0)

  useAnimationFrame(() => {
    const el = audio.current
    if (!el || !el.duration) return
    const now = el.currentTime
    if (now === wasAt.current) return
    const moved = now - wasAt.current
    wasAt.current = now
    at.set(now / el.duration)
    if (Math.floor(now) !== Math.floor(time) || Math.abs(moved) > 0.5) setTime(now)
    if (still) return
    // The same length of tape passes both reels, so the smaller one turns faster.
    turnLeft.set(turnLeft.get() - (moved * 3000) / left.get())
    turnRight.set(turnRight.get() - (moved * 3000) / right.get())
  })
  useEffect(() => () => {
    if (made.current) URL.revokeObjectURL(made.current)
  }, [])

  const toggle = async (): Promise<void> => {
    const el = audio.current
    if (!el) return
    if (playing) return el.pause()
    setFailed(false)
    try {
      if (typeof src !== "string" && !made.current) {
        made.current = await src()
        el.src = made.current
      }
      await el.play()
    } catch {
      setFailed(true)
    }
  }

  return (
    <div className={`w-[296px] ${className}`}>
      <audio ref={audio} src={typeof src === "string" ? src : undefined} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onLoadedMetadata={(e) => setLength(e.currentTarget.duration)} />
      <motion.div animate={{ y: playing ? 2 : 0 }} transition={{ type: "spring", duration: 0.3, bounce: 0.3 }} className="relative h-[188px] rounded-xl bg-primary text-primary-foreground">
        {["top-2.5 left-2.5", "top-2.5 right-2.5", "bottom-2.5 left-2.5", "right-2.5 bottom-2.5"].map((spot) => <span key={spot} aria-hidden className={`absolute size-1.5 rounded-full bg-primary-foreground/45 ${spot}`} />)}
        <div className="absolute inset-x-5 top-4 h-[122px] rounded-md bg-primary-foreground px-3.5 pt-2 text-primary">
          <p className="flex justify-between gap-3 text-[15px] leading-5 font-semibold"><span className="truncate">{title}</span>{note ? <span className="font-normal opacity-65">{note}</span> : null}</p>
        </div>
        <svg viewBox="0 0 296 188" className="absolute inset-0 size-full" aria-hidden>
          <defs><clipPath id={clip}><rect x="46" y="52" width="204" height="66" rx="10" /></clipPath></defs>
          <rect x="46" y="52" width="204" height="66" rx="10" className="fill-[color-mix(in_srgb,var(--primary-foreground)_62%,var(--primary))]" />
          <g clipPath={`url(#${clip})`}>
            <Reel x={98} tape={left} turn={turnLeft} />
            <Reel x={198} tape={right} turn={turnRight} />
          </g>
          <path d="M62 188L70 152H226L234 188Z" className="fill-primary-foreground/14" />
          {[92, 204].map((x) => <circle key={x} cx={x} cy="171" r="5.5" className="fill-primary-foreground/70" />)}
          {[124, 172].map((x) => <rect key={x} x={x - 4} y="167" width="8" height="8" rx="2" className="fill-primary-foreground/70" />)}
        </svg>
      </motion.div>
      <div className="mt-4 grid grid-cols-[auto_1fr_auto] items-center gap-3">
        <button type="button" aria-label={playing ? "Pause" : `Play ${title}`} onClick={toggle} className="grid size-11 place-items-center rounded-lg bg-primary text-primary-foreground transition-[scale] duration-150 active:scale-[0.93]">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={playing ? "M6 4h4.5v16H6zM13.5 4H18v16h-4.5z" : "M7 4.2v15.6L20 12z"} /></svg>
        </button>
        <input
          type="range"
          aria-label="Position"
          aria-valuetext={`${clock(time)} of ${clock(length)}`}
          min={0}
          max={length || 1}
          step={0.1}
          value={time}
          disabled={!length}
          onChange={(e) => {
            if (!audio.current) return
            audio.current.currentTime = Number(e.target.value)
            setTime(Number(e.target.value))
          }}
          style={{ "--at": `${length ? (time / length) * 100 : 0}%` } as CSSProperties}
          className="h-11 w-full cursor-pointer appearance-none bg-[linear-gradient(to_right,var(--foreground)_var(--at),var(--border)_var(--at))] bg-size-[100%_3px] bg-center bg-no-repeat accent-foreground disabled:cursor-default [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-foreground [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-[calc(var(--radius)*0.5)] [&::-webkit-slider-thumb]:bg-foreground"
        />
        <span className="min-w-10 text-right text-[15px] text-muted-foreground tabular-nums">{failed ? "" : clock(time)}</span>
      </div>
      {failed ? <p role="alert" className="mt-1 text-sm text-muted-foreground">This recording could not be played.</p> : null}
    </div>
  )
}
