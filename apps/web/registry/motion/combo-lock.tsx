"use client"

import { useEffect, useId, useImperativeHandle, useRef, useState, type KeyboardEvent, type Ref } from "react"
import { motion, useAnimate, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react"

const ROW = 38
const TEN = Array.from({ length: 10 }, (_, i) => i)
const wrap = (n: number): number => ((n % 10) + 10) % 10

function Face({ n, at }: { n: number; at: MotionValue<number> }) {
  const away = useTransform(at, (v) => ((wrap(n - v) + 5) % 10) - 5)
  const y = useTransform(away, (a) => a * ROW)
  const scaleY = useTransform(away, (a) => Math.max(0, Math.cos((a * Math.PI) / 4.4)))
  const opacity = useTransform(away, (a) => Math.max(0, 1 - Math.abs(a) * 0.62))
  return <motion.span style={{ y, scaleY, opacity }} className="absolute inset-x-0 top-1/2 -mt-[19px] grid h-[38px] place-items-center">{n}</motion.span>
}

type WheelProps = { digit: number; onDigit: (digit: number) => void; onNext: () => void; label: string; disabled: boolean }

function Wheel({ digit, onDigit, onNext, label, disabled }: WheelProps) {
  const still = useReducedMotion()
  const at = useSpring(digit, { stiffness: 380, damping: 26 })
  const goal = useRef(digit)
  const from = useRef(0)
  useEffect(() => {
    // Takes the short way round from wherever the wheel is now.
    const step = ((wrap(digit - goal.current) + 5) % 10) - 5
    goal.current = Math.round(goal.current + step)
    if (still) at.jump(goal.current)
    else at.set(goal.current)
  }, [digit, at, still])
  const key = (e: KeyboardEvent): void => {
    const step = { ArrowUp: 1, ArrowDown: -1 }[e.key]
    if (step) onDigit(wrap(digit + step))
    else if (/^\d$/.test(e.key)) {
      onDigit(Number(e.key))
      onNext()
    } else return
    e.preventDefault()
  }
  return (
    <motion.div
      role="spinbutton"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-valuenow={digit}
      aria-valuemin={0}
      aria-valuemax={9}
      aria-disabled={disabled}
      onKeyDown={disabled ? undefined : key}
      onPanStart={() => (from.current = goal.current)}
      onPan={(_, info) => !disabled && at.jump(from.current - info.offset.y / ROW)}
      onPanEnd={(_, info) => {
        if (disabled) return
        const next = Math.round(from.current - (info.offset.y + info.velocity.y * 0.08) / ROW)
        goal.current = next
        at.set(next)
        onDigit(wrap(next))
      }}
      className={`relative h-[92px] w-[44px] touch-none overflow-hidden rounded-[5px] bg-[#1c1d20] bg-[repeating-linear-gradient(180deg,#ffffff12_0_1px,#0000_1px_4px)] text-[28px] leading-none font-semibold text-[#fbf7ec] tabular-nums outline-offset-3 outline-white select-none [text-shadow:0_-1px_1px_#000] ${disabled ? "" : "cursor-ns-resize"}`}
    >
      {TEN.map((n) => <Face key={n} n={n} at={at} />)}
      <span aria-hidden className="absolute inset-0 rounded-[inherit] bg-[linear-gradient(#000000d9,#0000_30%,#ffffff2e_44%,#0000_58%,#000000e0)] shadow-[inset_1px_0_0_#ffffff24,inset_-1px_0_0_#0009]" />
    </motion.div>
  )
}

export type LockHandle = { /** Turns the wheels to this code and tries it. Locks it again if it is open */ enter: (code: string) => void }

type ComboLockProps = {
  /** Return true to open. May ask a server. */
  onTry: (code: string) => boolean | Promise<boolean>
  onLock?: () => void
  length?: number
  label?: string
  wrongLabel?: string
  /** Colour of the metal body */
  color?: string
  ref?: Ref<LockHandle>
  className?: string
}

/** A short code entered on wheels. A wrong code rattles; the right one springs open. */
export function ComboLock({ onTry, onLock, length = 4, label = "Digit", wrongLabel = "That is not the code", color = "#1f63d6", ref, className = "" }: ComboLockProps) {
  const id = useId()
  const [digits, setDigits] = useState<number[]>(() => Array(length).fill(0))
  const [state, setState] = useState<"locked" | "trying" | "wrong" | "open">("locked")
  const [scope, run] = useAnimate<HTMLDivElement>()
  const wheels = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const opened = state === "open"

  const attempt = async (code = digits.join("")): Promise<void> => {
    if (state === "trying") return
    if (opened) {
      setState("locked")
      setDigits((all) => all.map((d, i) => wrap(d + 3 + i * 2)))
      return onLock?.()
    }
    setState("trying")
    const right = await Promise.resolve(onTry(code)).catch(() => false)
    setState(right ? "open" : "wrong")
    if (!right && !still && scope.current) {
      run("[data-shackle]", { y: [0, -5, 0, -5, 0, -3, 0] }, { duration: 0.42 })
      run(scope.current, { rotate: [0, -1.6, 1.4, -1, 0.6, 0] }, { duration: 0.42 })
    }
  }

  const hand = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => hand.current.forEach(clearTimeout), [])
  useImperativeHandle(ref, () => ({
    enter: (code) => {
      hand.current.forEach(clearTimeout)
      if (opened) return void attempt()
      setState("locked")
      hand.current = [...code].map((d, i) => setTimeout(() => setDigits((all) => all.map((old, k) => (k === i ? Number(d) : old))), i * 170))
      hand.current.push(setTimeout(() => void attempt(code), code.length * 170 + 420))
    },
  }))

  return (
    <div className={`grid w-[232px] justify-items-center ${className}`}>
      <div ref={scope} className="relative w-full pt-[86px]">
        <div data-shackle className="absolute inset-x-0 top-0 h-[120px] perspective-midrange">
          <motion.svg
            viewBox="0 0 232 120"
            initial={false}
            animate={opened ? { y: -20, rotateY: -42 } : { y: 0, rotateY: 0 }}
            transition={still ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 17, rotateY: { type: "spring", duration: 0.7, bounce: 0.2, delay: opened ? 0.1 : 0 } }}
            style={{ originX: 0.28 }}
            className="size-full overflow-visible"
            aria-hidden
          >
            <defs><linearGradient id={`${id}pin`} x2="1"><stop stopColor="#4d525c" /><stop offset=".3" stopColor="#fff" /><stop offset=".55" stopColor="#a2a8b3" /><stop offset=".85" stopColor="#e6e9ee" /><stop offset="1" stopColor="#50555f" /></linearGradient></defs>
            {/* A bent steel bar: the same line drawn thinner and lighter each time, moved towards the light */}
            <g fill="none">
              {([["#3b3f48", 21, 0], ["#8c929d", 18.5, 0], ["#c9ced6", 12, -1.5], ["#6e7480", 3.5, 4.5], ["#ffffff", 4, -4]] as const).map(([c, w, o]) => <path key={c} d={`M${66 + o} 118V62a${50 - o} ${50 - o} 0 0 1 ${100 - o * 2} 0V118`} stroke={c} strokeWidth={w} />)}
            </g>
            <path d="M155.500 92h21v7h-21z" fill="#2b2e35" />
          </motion.svg>
        </div>
        <div className="relative rounded-[22px] p-4 pt-5 pb-5 shadow-[inset_0_2px_1px_#ffffff9c,inset_0_-3px_4px_#0007,inset_2px_0_2px_#ffffff3d,inset_-2px_0_2px_#0004,0_22px_26px_-12px_#000a]" style={{ background: `repeating-linear-gradient(90deg,#ffffff0f 0 1px,#0000 1px 2px,#0000000f 2px 3px), linear-gradient(105deg,#0004,#ffffff59 22%,#fff0 40%,#0000 58%,#ffffff3d 76%,#0005), ${color}` }}>
          {/* Sleeves where the bar goes in */}
          {[66, 166].map((x) => <span key={x} aria-hidden style={{ left: x - 14 }} className="absolute -top-[5px] h-[7px] w-7 rounded-t-[4px] bg-[linear-gradient(90deg,#4d525c,#f7f8fa_30%,#8f95a0_60%,#4d525c)]" />)}
          <div ref={wheels} role="group" aria-label="Code" className="flex justify-between rounded-[9px] bg-[#060709] p-[5px] shadow-[inset_0_3px_6px_#000,0_1px_0_#ffffff70,0_-1px_1px_#0006]">
            {digits.map((digit, i) => (
              <Wheel
                key={i}
                digit={digit}
                label={`${label} ${i + 1}`}
                disabled={opened}
                onDigit={(d) => {
                  setDigits((all) => all.map((old, k) => (k === i ? d : old)))
                  if (state === "wrong") setState("locked")
                }}
                onNext={() => (wheels.current?.children[i + 1] as HTMLElement | undefined)?.focus()}
              />
            ))}
          </div>
        </div>
      </div>
      <button type="button" onClick={() => void attempt()} className="mt-6 min-h-11 min-w-28 rounded-[calc(var(--radius)*1.100)] bg-foreground/8 px-5 text-[15px] font-semibold transition-[scale,background-color] duration-150 hover:bg-foreground/14 active:scale-[0.96]">{opened ? "Lock" : "Open"}</button>
      <p role="status" className="mt-2 min-h-5 text-sm leading-5 text-muted-foreground">{state === "wrong" ? wrongLabel : opened ? "Unlocked" : ""}</p>
    </div>
  )
}
