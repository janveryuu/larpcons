"use client"

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react"
import { animate, motion, useMotionTemplate, useMotionValue, useTransform, type AnimationPlaybackControls } from "motion/react"

type HoldButtonProps = {
  children: ReactNode
  onConfirm: () => void
  /** Milliseconds to hold. Default 900. */
  holdFor?: number
  /** Shown for a moment after confirming */
  doneLabel?: ReactNode
  /** Shown when a screen reader or script clicks, which cannot hold */
  askLabel?: ReactNode
  disabled?: boolean
  className?: string
}

/** For actions that are hard to undo. Letting go early drains the fill and nothing happens. */
export function HoldButton({ children, onConfirm, holdFor = 900, doneLabel = "Done", askLabel = "Press again to confirm", disabled, className = "" }: HoldButtonProps) {
  const [phase, setPhase] = useState<"idle" | "ask" | "done">("idle")
  const progress = useMotionValue(0)
  const rest = useTransform(progress, (v) => 100 - v)
  const clipPath = useMotionTemplate`inset(0 ${rest}% 0 0)`
  const running = useRef<AnimationPlaybackControls>(undefined)
  const reset = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => {
    running.current?.stop()
    clearTimeout(reset.current)
  }, [])

  const settle = (after: number): void => {
    clearTimeout(reset.current)
    reset.current = setTimeout(() => {
      setPhase("idle")
      animate(progress, 0, { duration: 0.3, ease: [0.22, 1, 0.36, 1] })
    }, after)
  }
  const confirm = (): void => {
    progress.set(100)
    setPhase("done")
    onConfirm()
    settle(1400)
  }
  const press = (): void => {
    if (disabled || phase === "done") return
    clearTimeout(reset.current)
    running.current?.stop()
    running.current = animate(progress, 100, {
      duration: (holdFor / 1000) * (1 - progress.get() / 100),
      ease: "linear",
      onComplete: confirm,
    })
  }
  const release = (): void => {
    if (phase === "done" || progress.get() >= 100) return
    running.current?.stop()
    animate(progress, 0, { type: "spring", duration: 0.4, bounce: 0 })
  }
  const holds = (e: KeyboardEvent): boolean => e.key === " " || e.key === "Enter"
  const click = (e: MouseEvent): void => {
    // A click with no pointer behind it comes from assistive technology.
    if (e.detail !== 0 || phase === "done") return
    if (phase === "ask") return confirm()
    setPhase("ask")
    settle(4000)
  }
  const label = phase === "done" ? doneLabel : phase === "ask" ? askLabel : children

  return (
    <motion.button
      type="button"
      disabled={disabled}
      whileTap={{ scale: 0.975 }}
      transition={{ type: "spring", duration: 0.3, bounce: 0 }}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        press()
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={(e) => {
        if (!holds(e)) return
        e.preventDefault()
        if (!e.repeat) press()
      }}
      onKeyUp={(e) => holds(e) && release()}
      onBlur={release}
      onClick={click}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative inline-flex min-h-11 touch-none items-center justify-center overflow-hidden rounded-lg border border-border bg-card px-5 text-[15px] font-medium text-card-foreground select-none disabled:opacity-45 ${className}`}
    >
      <span aria-live="polite">{label}</span>
      <motion.span aria-hidden style={{ clipPath }} className="absolute inset-0 flex items-center justify-center bg-primary text-primary-foreground">
        {label}
      </motion.span>
    </motion.button>
  )
}
