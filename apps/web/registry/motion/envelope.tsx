"use client"

import { useEffect, useId, useImperativeHandle, useRef, useState, type FormEvent, type Ref } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

const PANEL = 70
type Phase = "write" | "fold" | "drop" | "seal" | "away" | "sent"
const past = (phase: Phase, step: Phase): boolean => {
  const order: Phase[] = ["write", "fold", "drop", "seal", "away", "sent"]
  return order.indexOf(phase) >= order.indexOf(step)
}

export type EnvelopeHandle = { write: (text: string) => void; send: () => void; /** Back to an empty page */ again: () => void }

type EnvelopeProps = {
  /** Reject to hand the letter back, unfolded, with every word still there */
  onSend: (message: string) => void | Promise<void>
  label?: string
  placeholder?: string
  maxLength?: number
  sentLabel?: string
  failedLabel?: string
  ref?: Ref<EnvelopeHandle>
  className?: string
}

/** A message field that folds, goes into its envelope and leaves. */
export function Envelope({ onSend, label = "Message", placeholder = "Write a short note", maxLength = 110, sentLabel = "On its way", failedLabel = "It did not send. Your note is still here.", ref, className = "" }: EnvelopeProps) {
  const [text, setText] = useState("")
  const [phase, setPhase] = useState<Phase>("write")
  const [failed, setFailed] = useState(false)
  const still = useReducedMotion()
  const field = useRef<HTMLTextAreaElement>(null)
  const alive = useRef(true)
  // Focus moves to the next button only for someone who sent it by hand.
  const [byHand, setByHand] = useState(false)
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
  const submit = (e: FormEvent): void => {
    e.preventDefault()
    if (phase !== "write") return
    if (!text.trim()) return field.current?.focus()
    setByHand(true)
    void send()
  }
  const send = async (): Promise<void> => {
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

  useImperativeHandle(ref, () => ({
    write: (next) => { if (phase === "write") setText(next.slice(0, maxLength)) },
    send: () => { if (phase === "write" && text.trim()) { setByHand(false); void send() } },
    again: () => { if (phase === "sent") { setText(""); setPhase("write") } },
  }))

  const folded = past(phase, "fold")
  const sealed = past(phase, "seal")
  const gone = past(phase, "away")
  const spring = still ? { duration: 0 } : ({ type: "spring", duration: 0.55, bounce: 0.12 } as const)
  const paper = "absolute inset-0 overflow-hidden bg-[#fffdf6] backface-hidden"

  return (
    <form onSubmit={submit} className={`relative h-[342px] w-[280px] ${className}`}>
      <motion.div
        inert={gone}
        initial={false}
        animate={gone ? { x: 190, y: -26, rotate: 7, opacity: 0 } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
        transition={still ? { duration: 0 } : gone ? { duration: 0.5, ease: [0.5, 0, 0.9, 0.5] } : { duration: 0.35 }}
        className="absolute inset-0"
      >
        <div className="absolute inset-x-0 top-[170px] h-40 rounded-[5px] bg-[#274f9e] bg-[radial-gradient(circle_at_50%_50%,#ffffff2e_1.300px,#fff0_1.800px)] bg-size-[9px_9px] shadow-[0_24px_28px_-12px_#000b]" />

        <div className="absolute inset-x-0 top-[170px] h-0 perspective-midrange" style={{ zIndex: sealed ? 4 : 0 }}>
          <motion.svg viewBox="0 0 280 88" initial={false} animate={{ rotateX: sealed ? 0 : 180 }} transition={spring} style={{ originY: 0 }} className="absolute top-0 left-0 block h-[88px] w-full [filter:drop-shadow(0_2px_3px_#0005)]" aria-hidden>
            <defs><linearGradient id={`${id}flap`} x2="0" y2="1"><stop stopColor="#fdf8ea" /><stop offset="1" stopColor="#e6dcc2" /></linearGradient></defs>
            <path d="M0 0H280L156 82Q140 91 124 82Z" fill={sealed ? `url(#${id}flap)` : "#3561b8"} stroke="#6b5a34" strokeOpacity=".35" strokeWidth=".8" />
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
                <div className={`${paper} ${i === 0 ? "rounded-t-md" : ""} ${i === 2 ? "rounded-b-md" : ""}`}>
                  <p style={{ marginTop: -i * PANEL }} className={`h-[210px] px-4 py-3.5 text-[16px] leading-6 wrap-break-word whitespace-pre-wrap text-[#1f3a8a] ${phase === "write" ? "invisible" : ""}`}>{text}</p>
                  {folded ? <span className="absolute inset-0 bg-[linear-gradient(180deg,#0000001f,#0000_30%,#0000_70%,#0000001a)]" /> : null}
                </div>
                <div className={`${paper} rotate-x-180 bg-[linear-gradient(180deg,#efe8d6,#f8f3e6)]`} />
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
              className={`absolute inset-0 resize-none overflow-hidden rounded-md bg-transparent bg-[repeating-linear-gradient(180deg,#0000_0_23px,#2f5fb52e_23px_24px)] bg-position-[0_12px] px-4 py-3.5 text-[16px] leading-6 text-[#1f3a8a] outline-offset-[-3px] outline-[#1f4fd8] placeholder:text-[#6d654f] ${phase === "write" ? "" : "invisible"}`}
            />
          </motion.div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-[170px] z-2 h-40 overflow-hidden rounded-b-lg">
          <svg viewBox="0 0 280 160" className="absolute inset-0 size-full" aria-hidden>
            <defs>
              <linearGradient id={`${id}side`} x2="1"><stop stopColor="#f7f0dd" /><stop offset=".5" stopColor="#e9dfc6" /><stop offset="1" stopColor="#f7f0dd" /></linearGradient><linearGradient id={`${id}front`} x2="0" y2="1"><stop stopColor="#fffaec" /><stop offset="1" stopColor="#eee4cb" /></linearGradient>
              <pattern id={`${id}post`} width="36" height="36" patternUnits="userSpaceOnUse" patternTransform="skewX(-38)"><path d="M0 0h9v36H0z" fill="#d8341c" /><path d="M18 0h9v36h-9z" fill="#2458b8" /></pattern>
              <filter id={`${id}lift`} x="-10%" y="-20%" width="120%" height="130%"><feDropShadow dx="0" dy="-1.500" stdDeviation="2.200" floodOpacity=".35" /></filter>
            </defs>
            <path d="M0 0L124 66Q140 75 156 66L280 0V160H0Z" fill={`url(#${id}side)`} />
            <path d="M0 160L122 64Q140 51 158 64L280 160Z" fill={`url(#${id}front)`} filter={`url(#${id}lift)`} />
            <path d="M0 152.500h280V160H0z" fill={`url(#${id}post)`} />
          </svg>
          <button type="submit" disabled={phase !== "write"} className={`${sealed ? "opacity-0" : ""} pointer-events-auto absolute bottom-[22px] left-1/2 min-h-11 -translate-x-1/2 rounded-[calc(var(--radius)*1.100)] bg-[linear-gradient(180deg,#3a6fd6,#1d47a4)] px-6 text-[16px] font-semibold text-white shadow-[inset_0_1px_0_#ffffff80,0_4px_8px_-2px_#0007] outline-offset-3 outline-[#1d47a4] transition-[scale,opacity] duration-150 active:scale-[0.96]`}>
            {phase === "write" ? "Send" : "Sending"}
          </button>
        </div>
        <motion.span
          aria-hidden
          initial={false}
          animate={{ scale: sealed ? 1 : 0, rotate: sealed ? 0 : -50 }}
          transition={still ? { duration: 0 } : { type: "spring", duration: 0.45, bounce: 0.4, delay: sealed ? 0.28 : 0 }}
          className="absolute top-[222px] left-[115px] z-5 size-[50px]"
        >
          <svg viewBox="0 0 50 50" className="size-full overflow-visible [filter:drop-shadow(0_3px_3px_#0008)]"><defs><radialGradient id={`${id}wax`} cx=".34" cy=".26" r=".85"><stop stopColor="#ff8264" /><stop offset=".34" stopColor="#d6291a" /><stop offset="1" stopColor="#7c0f0b" /></radialGradient></defs><path d="M24 1c8-1 11 4 16 6s10 9 8 16 1 10-3 16-11 7-17 9-12 1-18-3S1 34 2 26 1 14 7 9s10-7 17-8z" fill={`url(#${id}wax)`} /><circle cx="25" cy="25" r="15.500" fill="#a81a10" stroke="#5e0a07" strokeOpacity=".7" /><path d="M10.500 28a15 15 0 0 0 29 0" fill="none" stroke="#ff9a80" strokeOpacity=".8" strokeWidth="1.200" /><path d="m17 25.500 5.500 5.500L33.500 19.500" fill="none" stroke="#5e0a07" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><path d="m17 26.500 5.500 5.500L33.500 20.500" fill="none" stroke="#ff8a70" strokeWidth="1.300" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </motion.span>
      </motion.div>

      <AnimatePresence>
        {phase === "sent" ? (
          <motion.div initial={{ opacity: 0, y: still ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="absolute inset-0 grid place-content-center justify-items-center gap-4">
            <p className="text-xl font-semibold">{sentLabel}</p>
            <button type="button" autoFocus={byHand} onClick={() => { setText(""); setPhase("write") }} className="min-h-11 rounded-[calc(var(--radius)*1.100)] bg-foreground/8 px-5 text-[15px] font-semibold transition-[scale,background-color] duration-150 hover:bg-foreground/14 active:scale-[0.97]">Write another</button>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <p id={`${id}-failed`} role="status" className="absolute inset-x-0 bottom-0 text-center text-sm text-muted-foreground">{failed ? failedLabel : ""}</p>
    </form>
  )
}
