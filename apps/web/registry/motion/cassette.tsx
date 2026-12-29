"use client"

import { useEffect, useId, useRef, useState, type CSSProperties } from "react"
import { animate, motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react"

const [HUB, FULL] = [18, 48]
const clock = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`

function Reel({ id, x, tape, turn }: { id: string; x: number; tape: MotionValue<number>; turn: MotionValue<number> }) {
  const edge = useTransform(tape, (r) => r + 1)
  return (
    <g>
      <motion.circle cx={x} cy="88" r={edge} fill="#140a05" />
      <motion.circle cx={x} cy="88" r={tape} fill={`url(#${id}wound${x})`} />
      <clipPath id={`${id}reel${x}`}><motion.circle cx={x} cy="88" r={tape} /></clipPath>
      {/* The light stays where it is while the reel turns under it */}
      <g clipPath={`url(#${id}reel${x})`} fill="#ffd9b0" opacity=".3" filter={`url(#${id}soft)`}><path d={`M${x} 88L${x - 34} 32H${x - 8}ZM${x} 88L${x + 34} 144H${x + 8}Z`} /></g>
      <circle cx={x} cy="88" r="17" fill="#0006" />
      <motion.g style={{ rotate: turn }}>
        <circle cx={x} cy="88" r="16" fill={`url(#${id}hub)`} />
        {[30, 150, 270].map((a) => <circle key={a} cx={x} cy="75" r="1.300" fill="#a89f8c" transform={`rotate(${a} ${x} 88)`} />)}
        <circle cx={x} cy="88" r="10.500" fill="#0c0b0b" />
        {[0, 60, 120, 180, 240, 300].map((a) => <rect key={a} x={x - 1.7} y="77" width="3.400" height="6.500" rx="1.200" transform={`rotate(${a} ${x} 88)`} fill="#f4efe3" />)}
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
  /** Four stripes on the label. Any CSS colours */
  stripes?: string[]
  /** Winds the tape to this place without sound, from 0 to 1. For demos */
  glance?: number
  className?: string
}

/** An audio player whose tape really moves from one reel to the other. */
export function Cassette({ src, title, note, stripes = ["#c8321a", "#ea6a1e", "#f3ab35", "#1c7a74"], glance, className = "" }: CassetteProps) {
  const audio = useRef<HTMLAudioElement>(null)
  const made = useRef<string>(undefined)
  const id = useId()
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [length, setLength] = useState(0)
  const [failed, setFailed] = useState(false)
  const still = useReducedMotion()
  const at = useMotionValue(0)
  const left = useTransform(at, (p) => Math.sqrt(HUB ** 2 + (FULL ** 2 - HUB ** 2) * (1 - p)))
  const right = useTransform(at, (p) => Math.sqrt(HUB ** 2 + (FULL ** 2 - HUB ** 2) * p))
  // The same length of tape passes both reels, so the smaller one turns faster.
  // Work that out and the angle of a reel is simply how much its radius has changed.
  const pace = still ? 0 : 3.4 * (length || 15)
  const turnLeft = useTransform(() => (left.get() - FULL) * pace)
  const turnRight = useTransform(() => (HUB - right.get()) * pace)
  const was = useRef(0)

  useAnimationFrame(() => {
    const el = audio.current
    if (!el || !el.duration || el.currentTime === was.current) return
    const now = el.currentTime, jump = Math.abs(now - was.current) > 0.5
    was.current = now
    at.set(now / el.duration)
    if (Math.floor(now) !== Math.floor(time) || jump) setTime(now)
  })
  useEffect(() => {
    if (glance === undefined || playing) return
    const run = animate(at, glance, { duration: still ? 0 : 1.9, ease: [0.45, 0, 0.2, 1] })
    return () => run.stop()
  }, [glance, playing, at, still])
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
    <div className={`w-[304px] ${className}`}>
      <audio ref={audio} src={typeof src === "string" ? src : undefined} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onLoadedMetadata={(e) => setLength(e.currentTarget.duration)} />
      <motion.div initial={false} animate={{ y: playing ? 3 : 0 }} transition={{ type: "spring", duration: 0.3, bounce: 0.3 }} className="relative [filter:drop-shadow(0_20px_16px_#0008)]">
        <svg viewBox="0 0 304 194" className="block w-full" aria-hidden>
          <defs>
            <linearGradient id={`${id}shell`} x2=".2" y2="1"><stop stopColor="#4a4e57" /><stop offset=".5" stopColor="#2b2e34" /><stop offset="1" stopColor="#191a1e" /></linearGradient>
            <linearGradient id={`${id}label`} x2="0" y2="1"><stop stopColor="#fffaf0" /><stop offset="1" stopColor="#ece2cc" /></linearGradient>
            <linearGradient id={`${id}glass`} x2="1" y2="1"><stop stopColor="#fff" stopOpacity=".42" /><stop offset=".3" stopColor="#fff" stopOpacity=".08" /><stop offset=".31" stopColor="#fff" stopOpacity="0" /><stop offset=".68" stopColor="#fff" stopOpacity="0" /><stop offset=".69" stopColor="#fff" stopOpacity=".12" /><stop offset="1" stopColor="#fff" stopOpacity=".02" /></linearGradient>
            <radialGradient id={`${id}hub`} cx=".4" cy=".3"><stop stopColor="#fffdf6" /><stop offset="1" stopColor="#cfc6b2" /></radialGradient>
            <radialGradient id={`${id}steel`} cx=".35" cy=".3"><stop stopColor="#f3f5f8" /><stop offset=".6" stopColor="#9aa0aa" /><stop offset="1" stopColor="#565b64" /></radialGradient>
            {/* Hundreds of turns of tape, one on another */}
            {[102, 202].map((x) => <radialGradient key={x} id={`${id}wound${x}`} gradientUnits="userSpaceOnUse" cx={x} cy="88" r="3" spreadMethod="repeat"><stop stopColor="#4d2c1b" /><stop offset=".5" stopColor="#5f3822" /><stop offset="1" stopColor="#432516" /></radialGradient>)}
            <filter id={`${id}soft`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" /></filter>
            <clipPath id={`${id}win`}><rect x="50" y="57" width="204" height="62" rx="11" /></clipPath>
            <clipPath id={`${id}paper`}><rect x="18" y="16" width="268" height="124" rx="7" /></clipPath>
          </defs>
          <rect x="1" y="1" width="302" height="192" rx="13" fill={`url(#${id}shell)`} /><rect x="1.700" y="1.700" width="300.600" height="190.600" rx="12.300" fill="none" stroke="#fff" strokeOpacity=".24" /><path d="M14 2h276" stroke="#fff" strokeOpacity=".5" strokeLinecap="round" />
          <rect x="16.500" y="14.500" width="271" height="127" rx="8" fill="#0007" />
          <g clipPath={`url(#${id}paper)`}>
            <rect x="18" y="16" width="268" height="124" fill={`url(#${id}label)`} />
            {stripes.slice(0, 4).map((c, i) => <rect key={i} x="18" y={60 + i * 14} width="268" height="14" fill={c} />)}
            <path d="M34 46.500h236" stroke="#2a2214" strokeOpacity=".22" /><path d="M18 16.500h268" stroke="#fff" />
          </g>
          <rect x="48.500" y="55.500" width="207" height="65" rx="12.500" fill="#fffaf0" />
          <g clipPath={`url(#${id}win)`}>
            <rect x="50" y="57" width="204" height="62" fill="#17171a" /><path d="M50 119h204" stroke="#5f3822" strokeWidth="5" />
            <Reel id={id} x={102} tape={left} turn={turnLeft} /><Reel id={id} x={202} tape={right} turn={turnRight} />
            {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${138 + i * 7} 111v${i % 2 ? 4 : 6}`} stroke="#fff" strokeOpacity=".75" strokeWidth="1.200" />)}
            <rect x="50" y="57" width="204" height="62" fill={`url(#${id}glass)`} />
          </g>
          <rect x="50.500" y="57.500" width="203" height="61" rx="10.500" fill="none" stroke="#000" strokeOpacity=".5" />
          <path d="m60 193 8-36q1-5 6-5h156q5 0 6 5l8 36" fill="#fff" fillOpacity=".05" stroke="#fff" strokeOpacity=".2" /><path d="m62 193 8-35q1-4 5-4h154q4 0 5 4" fill="none" stroke="#000" strokeOpacity=".5" />
          {[96, 208].map((x) => <g key={x}><circle cx={x} cy="176" r="6.500" fill="#08080a" /><path d={`M${x - 6} 178a6.500 6.500 0 0 0 12 0`} stroke="#fff" strokeOpacity=".3" fill="none" /></g>)}
          {[126, 178].map((x) => <rect key={x} x={x - 4.5} y="171.500" width="9" height="9" rx="2" fill="#08080a" stroke="#fff" strokeOpacity=".16" />)}
          {[[11, 11, 20], [293, 11, 70], [11, 183, 48], [293, 183, 8], [152, 160, 35]].map(([x, y, a]) => <g key={`${x} ${y}`} transform={`rotate(${a} ${x} ${y})`}><circle cx={x} cy={y} r="4.400" fill="#0009" /><circle cx={x} cy={y} r="3.700" fill={`url(#${id}steel)`} /><path d={`M${x! - 2.2} ${y}h4.400M${x} ${y! - 2.2}v4.400`} stroke="#2c2f35" strokeWidth="1.100" /></g>)}
        </svg>
        <p className="absolute inset-x-[34px] top-[22px] flex items-baseline justify-between gap-3 text-[16px] leading-6 font-semibold text-[#211a0f]"><span className="truncate">{title}</span>{note ? <span className="shrink-0 text-[14px] font-medium text-[#5b4d33]">{note}</span> : null}</p>
      </motion.div>
      <div className="mt-5 grid grid-cols-[auto_1fr_auto] items-center gap-3">
        <button type="button" aria-label={playing ? "Pause" : `Play ${title}`} onClick={toggle} className={`grid h-11 w-14 place-items-center rounded-[calc(var(--radius)*0.9)] text-[#1d1f23] transition-[translate,box-shadow,filter] duration-100 ${playing ? "translate-y-[3px] bg-[linear-gradient(180deg,#c9cdd4,#e6e8ec)] shadow-[inset_0_2px_4px_#0005,0_1px_0_#7d828c]" : "bg-[linear-gradient(180deg,#fdfdfe,#c8ccd4)] shadow-[inset_0_1px_0_#fff,0_3px_0_#7d828c,0_7px_9px_-3px_#0008] active:translate-y-[3px] active:shadow-[inset_0_1px_0_#fff,0_0_0_#7d828c]"}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={playing ? "M6 4h4.500v16H6zM13.500 4H18v16h-4.500z" : "M7 4.200v15.600L20 12z"} /></svg>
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
          className="h-11 w-full cursor-pointer appearance-none bg-[linear-gradient(to_right,#ea6a1e_var(--at),var(--border)_var(--at))] bg-size-[100%_4px] bg-center bg-no-repeat disabled:cursor-default [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[#fff] [&::-moz-range-thumb]:shadow-[0_1px_3px_#000a] [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_#0002,0_1px_3px_#000a]"
        />
        <span className="min-w-10 text-right text-[15px] text-muted-foreground tabular-nums">{failed ? "" : clock(time)}</span>
      </div>
      {failed ? <p role="alert" className="mt-1 text-sm text-muted-foreground">This recording could not be played.</p> : null}
    </div>
  )
}
