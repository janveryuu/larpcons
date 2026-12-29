"use client"

import { useEffect, useId, useRef, useState } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react"

export type SignMessage = {
  id: string
  text: string
  /** A smaller line under it */
  note?: string
  /** Any CSS background */
  background: string
  ink: string
}

const mod = (n: number, by: number): number => ((n % by) + by) % by

/** The full poster. Every slat shows its own strip of it. */
function Poster({ message, width, height }: { message: SignMessage; width: number; height: number }) {
  // Long words get smaller letters, so the poster always fits.
  const longest = Math.max(...message.text.split("\n").map((line) => line.length))
  const size = Math.min(height * (message.text.includes("\n") ? 0.36 : 0.5), (width * 1.62) / longest)
  return (
    <span className="absolute inset-0 flex flex-col items-center justify-center text-center" style={{ background: message.background, color: message.ink }}>
      <span className="font-bold tracking-[-0.045em] whitespace-pre-line" style={{ fontSize: size, lineHeight: 0.94 }}>{message.text}</span>
      {message.note ? <span className="mt-2.5 text-[15px] leading-none font-semibold">{message.note}</span> : null}
    </span>
  )
}

function Face({ side, angle, message, strip, slat, width, height }: { side: number; angle: MotionValue<number>; message: SignMessage; strip: number; slat: number; width: number; height: number }) {
  // A face is lit when it looks at you, and falls into shade as it turns away.
  const dark = useTransform(angle, (a) => {
    const off = mod(a + side * 120 + 180, 360) - 180
    return Math.min(0.86, Math.abs(off) / 78 + (off < 0 ? 0.08 : 0))
  })
  return (
    <span className="absolute inset-0 overflow-hidden backface-hidden" style={{ transform: `rotateY(${side * 120}deg) translateZ(${slat / (2 * Math.sqrt(3))}px)` }}>
      <span className="absolute inset-y-0" style={{ width, left: -strip * slat }}><Poster message={message} width={width} height={height} /></span>
      <span className="absolute inset-0 bg-[linear-gradient(90deg,#0004,#0000_9%,#ffffff1f_16%,#0000_40%_86%,#0005)]" />
      <motion.span className="absolute inset-0 bg-black" style={{ opacity: dark }} />
    </span>
  )
}

function Slat({ strip, turn, from, still, messages, slat, width, height }: { strip: number; turn: number; from: number; still: boolean; messages: SignMessage[]; slat: number; width: number; height: number }) {
  const angle = useMotionValue(-turn * 120)
  useEffect(() => {
    const goal = -turn * 120
    if (angle.get() === goal) return
    const move = animate(angle, goal, still ? { duration: 0 } : { type: "spring", stiffness: 62, damping: 11.5, mass: 0.9, delay: from * 0.045 })
    return () => move.stop()
  }, [angle, turn, from, still])
  return (
    <motion.span className="relative block h-full [transform-style:preserve-3d]" style={{ width: slat, rotateY: angle }}>
      {[0, 1, 2].map((side) => {
        // Each side always holds the poster of the turn it is nearest to, so it is ready before it comes round.
        const near = turn + (mod(side - turn + 1, 3) - 1)
        return <Face key={side} side={side} angle={angle} message={messages[mod(near, messages.length)]!} strip={strip} slat={slat} width={width} height={height} />
      })}
    </motion.span>
  )
}

type PrismSignProps = {
  messages: SignMessage[]
  /** The message in front. It may keep counting up. Leave it out and the sign keeps it */
  index?: number
  onIndexChange?: (index: number) => void
  slats?: number
  width?: number
  height?: number
  label?: string
  className?: string
}

/** A roadside sign of three-sided slats. They turn one after another, and the next message is there. */
export function PrismSign({ messages, index, onIndexChange, slats = 13, width = 325, height = 150, label = "Sign", className = "" }: PrismSignProps) {
  const uid = useId()
  const still = Boolean(useReducedMotion())
  const [own, setOwn] = useState(0)
  const [first, setFirst] = useState(0)
  const board = useRef<HTMLButtonElement>(null)
  const turn = index ?? own
  const slat = width / slats
  const now = messages[mod(turn, messages.length)]!
  return (
    <div role="group" aria-label={label} className={`relative select-none ${className}`} style={{ width: width + 28 }}>
      {/* Two lamps lean over the sign and light it from above */}
      <svg aria-hidden viewBox="0 0 352 44" className="relative z-10 block w-full overflow-visible">
        <defs>
          <linearGradient id={`${uid}prism-arm`} x1="0" x2="1"><stop stopColor="#5b6069" /><stop offset=".4" stopColor="#e8ebf0" /><stop offset="1" stopColor="#4a4e56" /></linearGradient>
          <linearGradient id={`${uid}prism-hood`} x1="0" x2="1"><stop stopColor="#1b1d21" /><stop offset=".32" stopColor="#7b818c" /><stop offset=".5" stopColor="#3a3e46" /><stop offset="1" stopColor="#121317" /></linearGradient>
        </defs>
        {[88, 264].map((x) => (
          <g key={x}>
            <path d={`M${x} 48V20Q${x} 9 ${x + (x < 176 ? 13 : -13)} 9`} fill="none" stroke={`url(#${uid}prism-arm)`} strokeWidth="4.500" strokeLinecap="round" />
            <path d={`M${x - 30 + (x < 176 ? 26 : 4)} 31q2-23 15-23t15 23z`} fill={`url(#${uid}prism-hood)`} />
            <ellipse cx={x + (x < 176 ? 11 : -11)} cy="31" rx="15" ry="3.200" fill="#fff4cf" />
          </g>
        ))}
      </svg>
      <button
        ref={board}
        type="button"
        aria-label={`${now.text.replace("\n", " ")}${now.note ? `. ${now.note}` : ""}. Show the next message`}
        onClick={(e) => {
          // The slat under your finger goes first.
          const box = board.current!.getBoundingClientRect()
          setFirst(e.detail ? Math.floor(((e.clientX - box.left) / box.width) * slats) : 0)
          setOwn(turn + 1)
          onIndexChange?.(turn + 1)
        }}
        className="relative block w-full rounded-[calc(var(--radius)*0.7+4px)] bg-[linear-gradient(160deg,#f3f5f8,#a4aab4_22%,#6d727c_46%,#c9ced6_70%,#5a5f68)] p-3.5 shadow-[inset_0_1px_1px_#fff,inset_0_-1px_1px_#0008,0_26px_34px_-20px_#000c] outline-offset-4 transition-[scale] duration-200 ease-out active:scale-[0.985]"
      >
        <span aria-hidden className="relative block overflow-hidden rounded-[calc(var(--radius)*0.3+1px)] bg-[#08090b] shadow-[0_0_0_2px_#1d1f24]" style={{ height, perspective: 1100 }}>
          <span className="flex h-full">
            {Array.from({ length: slats }, (_, i) => <Slat key={i} strip={i} turn={turn} from={Math.abs(i - first)} still={still} messages={messages} slat={slat} width={width} height={height} />)}
          </span>
          <span className="absolute inset-0 bg-[radial-gradient(46%_92%_at_28%_-6%,#fff6d8a8,#fff0),radial-gradient(46%_92%_at_72%_-6%,#fff6d8a8,#fff0),linear-gradient(#0000_52%,#0007)] mix-blend-soft-light" />
          <span className="absolute inset-0 shadow-[inset_0_5px_9px_#000b,inset_0_0_0_1px_#0008]" />
        </span>
        {[["left-1", "top-1"], ["right-1", "top-1"], ["left-1", "bottom-1"], ["right-1", "bottom-1"]].map(([x, y]) => <span key={x! + y} aria-hidden className={`absolute ${x} ${y} size-[7px] rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff,#8b9099_55%,#3c4048)] shadow-[0_1px_1px_#0006]`} />)}
      </button>
      <p aria-live="polite" className="sr-only">{own ? now.text.replace("\n", " ") : ""}</p>
    </div>
  )
}
