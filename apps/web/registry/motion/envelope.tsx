"use client"

import { useEffect, useId, useRef, useState, type FormEvent } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

const PANEL = 70
type Phase = "write" | "fold" | "drop" | "seal" | "away" | "sent"
const past = (phase: Phase, step: Phase): boolean => {
  const order: Phase[] = ["write", "fold", "drop", "seal", "away", "sent"]
  return order.indexOf(phase) >= order.indexOf(step)
}

type EnvelopeProps = {
  /** Reject to hand the letter back, unfolded, with every word still there */
  onSend: (message: string) => void | Promise<void>
  label?: string
  placeholder?: string
  maxLength?: number
  sentLabel?: string
  failedLabel?: string
  className?: string
}

/** A message field that folds, goes into its envelope and leaves. */
export function Envelope({ onSend, label = "Message", placeholder = "Write a short note", maxLength = 110, sentLabel = "On its way", failedLabel = "It did not send. Your note is still here.", className = "" }: EnvelopeProps) {
  const [text, setText] = useState("")
  const [phase, setPhase] = useState<Phase>("write")
  const [failed, setFailed] = useState(false)
  const still = useReducedMotion()
  const field = useRef<HTMLTextAreaElement>(null)
  const alive = useRef(true)
  const id = useId()
  useEffect(() => {
    alive.current = true
    return () => void (alive.current = false)
  }, [])

  const go = async (next: Phase, ms: number): Promise<void> => {
    if (!alive.current) return
    setPhase(next)
    await new Promise((done) => setTimeout(done, still ? 0 : ms))
  }
  const send = async (e: FormEvent): Promise<void> => {
    e.preventDefault()
    if (phase !== "write") return
    if (!text.trim()) return field.current?.focus()
    setFailed(false)
    const sending = Promise.resolve().then(() => onSend(text.trim())).then(() => true, () => false)
    await go("fold", 760)
    await go("drop", 460)
    await go("seal", 620)
    if (await sending) {
      await go("away", 520)
      return go("sent", 0)
    }
    await go("drop", 380)
    await go("fold", 420)
    await go("write", 0)
    setFailed(true)
  }

  const folded = past(phase, "fold")
  const sealed = past(phase, "seal")
  const gone = past(phase, "away")
  const spring = still ? { duration: 0 } : ({ type: "spring", duration: 0.55, bounce: 0.12 } as const)
  const paper = "absolute inset-0 overflow-hidden bg-card backface-hidden shadow-[inset_0_0_0_1px_var(--border)]"

  return (
    <form onSubmit={send} className={`relative h-[342px] w-[280px] ${className}`}>
      <motion.div
        inert={gone}
        initial={false}
        animate={gone ? { x: 190, y: -26, rotate: 7, opacity: 0 } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
        transition={still ? { duration: 0 } : gone ? { duration: 0.5, ease: [0.5, 0, 0.9, 0.5] } : { duration: 0.35 }}
        className="absolute inset-0"
      >
        <div className="absolute inset-x-0 top-[170px] h-40 rounded-b-lg bg-[color-mix(in_srgb,var(--primary)_78%,var(--background))]" />

        <div className="absolute inset-x-0 top-[170px] h-0 perspective-midrange" style={{ zIndex: sealed ? 4 : 0 }}>
          <motion.svg viewBox="0 0 280 78" initial={false} animate={{ rotateX: sealed ? 0 : 180 }} transition={spring} style={{ originY: 0 }} className="absolute top-0 left-0 block h-[78px] w-full" aria-hidden>
            <path d="M0 0H280L152 72Q140 79 128 72Z" className="fill-[color-mix(in_srgb,var(--primary)_88%,var(--background))]" />
          </motion.svg>
        </div>

        <div className="absolute top-2.5 left-3.5 z-1 h-[210px] w-[252px] perspective-distant">
          <motion.div initial={false} animate={{ y: past(phase, "drop") ? 106 : 0 }} transition={spring} className="absolute inset-0 transform-3d">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                aria-hidden
                initial={false}
                animate={{ rotateX: folded ? [-178, 0, 179][i]! : 0 }}
                transition={still ? { duration: 0 } : { type: "spring", duration: 0.6, bounce: 0.08, delay: folded === (i === 0) ? 0.16 : 0 }}
                style={{ top: i * PANEL, height: PANEL, originY: i === 0 ? 1 : 0 }}
                className="absolute inset-x-0 transform-3d"
              >
                <div className={`${paper} ${i === 0 ? "rounded-t-md" : ""} ${i === 2 ? "rounded-b-md" : ""}`} style={{ boxShadow: folded ? undefined : "none", border: "solid var(--border)", borderWidth: folded ? 0 : `${i ? 0 : 1}px 1px ${i < 2 ? 0 : 1}px` }}>
                  <p style={{ marginTop: -i * PANEL }} className={`h-[210px] px-4 py-3.5 text-[15px] leading-6 wrap-break-word whitespace-pre-wrap text-card-foreground ${phase === "write" ? "invisible" : ""}`}>{text}</p>
                </div>
                <div className={`${paper} rotate-x-180 bg-[color-mix(in_srgb,var(--card)_92%,var(--foreground))]`} />
              </motion.div>
            ))}
            <label htmlFor={id} className="sr-only">{label}</label>
            <textarea
              ref={field}
              id={id}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={placeholder}
              maxLength={maxLength}
              readOnly={phase !== "write"}
              aria-describedby={failed ? `${id}-failed` : undefined}
              style={{ transform: "translateZ(1px)" }}
              className={`absolute inset-0 resize-none overflow-hidden rounded-md bg-transparent px-4 py-3.5 text-[15px] leading-6 text-card-foreground outline-offset-[-3px] placeholder:text-muted-foreground ${phase === "write" ? "" : "invisible"}`}
            />
          </motion.div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-[170px] z-2 h-40 overflow-hidden rounded-b-lg">
          <svg viewBox="0 0 280 160" className="absolute inset-0 size-full" aria-hidden>
            <path d="M0 0L128 60Q140 67 152 60L280 0V160H0Z" className="fill-primary" />
            <path d="M0 160L118 56M280 160L162 56" className="fill-none stroke-primary-foreground/15" />
          </svg>
          <button type="submit" disabled={phase !== "write"} className="pointer-events-auto absolute bottom-4 left-1/2 min-h-11 -translate-x-1/2 rounded-lg bg-primary-foreground px-6 text-[15px] font-medium text-primary outline-offset-3 outline-primary-foreground transition-[scale] duration-150 active:scale-[0.96]">
            {phase === "write" ? "Send" : "Sending"}
          </button>
        </div>
        <motion.span
          aria-hidden
          initial={false}
          animate={{ scale: sealed ? 1 : 0, rotate: sealed ? 0 : -50 }}
          transition={still ? { duration: 0 } : { type: "spring", duration: 0.45, bounce: 0.4, delay: sealed ? 0.28 : 0 }}
          className="absolute top-[218px] left-[120px] z-5 grid size-10 place-items-center rounded-[calc(var(--radius)*1.1)] bg-primary-foreground text-primary"
        >
          <span className="size-7 rounded-[calc(var(--radius)*0.75)] border-[1.5px] border-primary" />
        </motion.span>
      </motion.div>

      <AnimatePresence>
        {phase === "sent" ? (
          <motion.div initial={{ opacity: 0, y: still ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="absolute inset-0 grid place-content-center justify-items-center gap-4">
            <p className="text-xl font-semibold">{sentLabel}</p>
            <button type="button" autoFocus onClick={() => { setText(""); setPhase("write") }} className="min-h-11 rounded-lg border border-border bg-card px-5 text-[15px] font-medium transition-[scale] duration-150 active:scale-[0.97]">Write another</button>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <p id={`${id}-failed`} role="status" className="absolute inset-x-0 bottom-0 text-center text-sm text-muted-foreground">{failed ? failedLabel : ""}</p>
    </form>
  )
}
