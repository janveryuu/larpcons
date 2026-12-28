"use client"

import { useEffect, useRef, useState, type KeyboardEvent } from "react"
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
      className={`relative h-[88px] w-11 touch-none overflow-hidden rounded-sm bg-primary-foreground text-[27px] leading-none font-semibold text-primary tabular-nums outline-offset-2 outline-primary-foreground select-none ${disabled ? "" : "cursor-ns-resize"}`}
    >
      {TEN.map((n) => <Face key={n} n={n} at={at} />)}
      <span aria-hidden className="absolute inset-0 bg-[linear-gradient(rgb(0_0_0/0.34),transparent_34%,transparent_66%,rgb(0_0_0/0.34))]" />
    </motion.div>
  )
}

type ComboLockProps = {
  /** Return true to open. May ask a server. */
  onTry: (code: string) => boolean | Promise<boolean>
  onLock?: () => void
  length?: number
  label?: string
  wrongLabel?: string
  className?: string
}

/** A short code entered on wheels. A wrong code rattles; the right one springs open. */
export function ComboLock({ onTry, onLock, length = 4, label = "Digit", wrongLabel = "That is not the code", className = "" }: ComboLockProps) {
  const [digits, setDigits] = useState<number[]>(() => Array(length).fill(0))
  const [state, setState] = useState<"locked" | "trying" | "wrong" | "open">("locked")
  const [scope, run] = useAnimate<HTMLDivElement>()
  const wheels = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const opened = state === "open"

  const attempt = async (): Promise<void> => {
    if (state === "trying") return
    if (opened) {
      setState("locked")
      setDigits((all) => all.map((d, i) => wrap(d + 3 + i * 2)))
      return onLock?.()
    }
    setState("trying")
    const right = await Promise.resolve(onTry(digits.join(""))).catch(() => false)
    setState(right ? "open" : "wrong")
    if (!right && !still && scope.current) {
      run("[data-shackle]", { y: [0, -5, 0, -5, 0, -3, 0] }, { duration: 0.42 })
      run(scope.current, { rotate: [0, -1.6, 1.4, -1, 0.6, 0] }, { duration: 0.42 })
    }
  }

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
            <path d="M66 118V62a50 50 0 0 1 100 0V118" className="fill-none stroke-muted-foreground" strokeWidth="19" />
            <path d="M61.5 118V62a54.5 54.5 0 0 1 60-54" className="fill-none stroke-background/40" strokeWidth="3" strokeLinecap="round" />
          </motion.svg>
        </div>
        <div className="relative rounded-2xl bg-primary p-4 pb-4.5">
          <div ref={wheels} role="group" aria-label="Code" className="flex justify-between">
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
      <button type="button" onClick={attempt} className="mt-5 min-h-11 min-w-28 rounded-lg border border-border bg-card px-5 text-[15px] font-medium transition-[scale] duration-150 active:scale-[0.96]">{opened ? "Lock" : "Open"}</button>
      <p role="status" className="mt-2 min-h-5 text-sm leading-5 text-muted-foreground">{state === "wrong" ? wrongLabel : opened ? "Unlocked" : ""}</p>
    </div>
  )
}
