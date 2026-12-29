"use client"

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react"
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"

export type FormField = { name: string; label: string; type?: "text" | "email" | "tel" | "date"; autoComplete?: string; optional?: boolean; placeholder?: string }
export type FormStep = { id: string; title: string; fields: FormField[] }
type Values = Record<string, string>

type FoldingFormProps = {
  steps: FormStep[]
  /** Runs once every step is right. Throw to let people try again */
  onSubmit: (values: Values) => Promise<unknown> | void
  values?: Values
  onValuesChange?: (values: Values) => void
  /** The open step. One past the last means it was sent */
  step?: number
  onStepChange?: (step: number) => void
  /** Keeps a draft under this name until the tab is closed */
  draft?: string
  send?: string
  done?: string
  className?: string
}

const rad = Math.PI / 180
const tidy = (field: FormField, v = ""): string => (field.type === "email" ? v.trim().toLowerCase() : v.trim())
const wrong = (field: FormField, v = ""): string => {
  const value = tidy(field, v)
  if (!value) return field.optional ? "" : `Add your ${field.label.toLowerCase()}`
  return field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? "That email looks unfinished" : ""
}

/** The open part of a step. It swings up on its top edge until it lies behind the title. */
function Leaf({ open, still, children }: { open: boolean; still: boolean; children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null)
  const angle = useMotionValue(open ? 0 : 90)
  const tall = useMotionValue(0)
  const height = useTransform([angle, tall], ([a, t]: number[]) => (t ? t * Math.cos(a! * rad) : a ? 0 : "auto"))
  const rotateX = useTransform(angle, (a) => -a)
  const shade = useTransform(angle, [0, 90], [0, 0.55])
  useEffect(() => {
    const watch = new ResizeObserver(() => tall.set(inner.current?.offsetHeight ?? 0))
    watch.observe(inner.current!)
    return () => watch.disconnect()
  }, [tall])
  useEffect(() => {
    const move = animate(angle, open ? 0 : 90, still ? { duration: 0 } : { type: "spring", stiffness: open ? 120 : 190, damping: open ? 17 : 27, delay: open ? 0.12 : 0 })
    return () => move.stop()
  }, [angle, open, still])
  return (
    <motion.div inert={!open} style={{ height, perspective: 900 }} className="relative overflow-hidden">
      <motion.div ref={inner} style={{ rotateX, transformOrigin: "50% 0%" }} className="relative">
        {children}
        <motion.span aria-hidden style={{ opacity: shade }} className="pointer-events-none absolute inset-0 bg-[#3a2608]" />
      </motion.div>
    </motion.div>
  )
}

/** A form on one sheet of paper. Finish a part and it folds away, with your answer still showing. */
export function FoldingForm({ steps, onSubmit, values: givenValues, onValuesChange, step: givenStep, onStepChange, draft, send = "Send", done = "Sent. Thank you.", className = "" }: FoldingFormProps) {
  const id = useId()
  const still = Boolean(useReducedMotion())
  const form = useRef<HTMLFormElement>(null)
  const [ownValues, setOwnValues] = useState<Values>({})
  const [ownStep, setOwnStep] = useState(0)
  const [errors, setErrors] = useState<Values>({})
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const byHand = useRef(false)
  const values = givenValues ?? ownValues
  const at = givenStep ?? ownStep
  const sent = at >= steps.length
  const [reached, setReached] = useState(at)
  if (at > reached) setReached(at)
  if (at === 0 && sent) setReached(0)

  const keep = (next: Values): void => {
    setOwnValues(next)
    onValuesChange?.(next)
    if (draft) try { sessionStorage.setItem(draft, JSON.stringify(next)) } catch { /* Private windows may refuse. The form still works. */ }
  }
  const go = (next: number): void => { byHand.current = true; setOwnStep(next); onStepChange?.(next) }
  const latest = useRef(keep)
  useEffect(() => { latest.current = keep })
  useEffect(() => {
    if (!draft) return
    let saved: Values | null = null
    try { saved = JSON.parse(sessionStorage.getItem(draft) ?? "null") as Values | null } catch { /* A broken draft is no draft. */ }
    if (saved) latest.current(saved)
  }, [draft])
  // The first field of the new part is ready to type in, but only if you moved here yourself.
  useEffect(() => {
    if (!byHand.current || sent) return
    byHand.current = false
    const timer = setTimeout(() => form.current?.querySelector<HTMLInputElement>(`[data-step="${at}"] input`)?.focus({ preventScroll: true }), still ? 0 : 180)
    return () => clearTimeout(timer)
  }, [at, sent, still])

  const submit = async (e: FormEvent): Promise<void> => {
    e.preventDefault()
    if (busy || sent) return
    const fields = steps[at]!.fields
    const found = Object.fromEntries(fields.map((f) => [f.name, wrong(f, values[f.name])]).filter(([, m]) => m)) as Values
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) { form.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus(); return }
    const clean = { ...values, ...Object.fromEntries(fields.map((f) => [f.name, tidy(f, values[f.name])])) }
    keep(clean)
    if (at < steps.length - 1) { go(at + 1); return }
    setBusy(true)
    setFailed(false)
    try {
      await onSubmit(clean)
      if (draft) try { sessionStorage.removeItem(draft) } catch { /* Nothing was kept. */ }
      go(steps.length)
    } catch { setFailed(true) }
    setBusy(false)
  }
  return (
    <form ref={form} noValidate onSubmit={submit} className={`relative w-[320px] text-[#2a2214] ${className}`}>
      <div className="relative rounded-[calc(var(--radius)*0.6+2px)] bg-[linear-gradient(180deg,#fffdf6,#f6efdd)] shadow-[inset_0_1px_0_#fff,inset_0_0_0_1px_#0000000d,0_30px_40px_-26px_#000c]">
        {steps.map((step, i) => {
          const open = i === at, past = i < at
          const answer = step.fields.map((f) => values[f.name]).filter(Boolean).join(", ")
          return (
            <div key={step.id} data-step={i} role="group" aria-labelledby={`${id}${step.id}`} className="relative">
              {i ? <span aria-hidden className="absolute inset-x-0 -top-px z-10 h-[7px] bg-[linear-gradient(180deg,#7d653430,#ffffffb0_30%,#0000)]" /> : null}
              <button type="button" id={`${id}${step.id}`} disabled={!past || busy || sent} onClick={() => go(i)} className="flex min-h-[58px] w-full items-center gap-3 rounded-[calc(var(--radius)*0.6+2px)] px-5 text-left outline-offset-[-3px] outline-[#2a2214]">
                <span aria-hidden className={`relative grid size-6 shrink-0 place-items-center rounded-full text-[13px] leading-none font-semibold tabular-nums transition-colors duration-300 ${past ? "bg-[#1b8f5f] text-white" : open ? "bg-[#2a2214] text-[#fffdf6]" : "bg-[#2a22141f]"}`}>
                  {past ? <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round"><motion.path d="m2 6.500 2.600 2.600L10 3" initial={{ pathLength: still ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: still ? 0 : 0.26, delay: still ? 0 : 0.12 }} /></svg> : i + 1}
                </span>
                <span className="shrink-0 text-[16px] font-semibold">{step.title}</span>
                {past && answer ? <motion.span initial={{ opacity: still ? 1 : 0, x: still ? 0 : -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: still ? 0 : 0.14 }} className="min-w-0 flex-1 truncate text-right text-[14px] text-[#6b5c3e]">{answer}</motion.span> : null}
                {past ? <span className="sr-only">. Change it</span> : null}
              </button>
              <Leaf open={open} still={still}>
                <div className="grid gap-3.5 px-5 pt-1 pb-5">
                  {step.fields.map((f) => (
                    <div key={f.name} className="text-[14px] leading-5 font-medium">
                      <label htmlFor={`${id}${f.name}`} className="block">{f.label}{f.optional ? <span className="font-normal text-[#6b5c3e]"> (optional)</span> : null}</label>
                      <input id={`${id}${f.name}`} name={f.name} type={f.type ?? "text"} autoComplete={f.autoComplete} placeholder={f.placeholder} value={values[f.name] ?? ""} aria-invalid={Boolean(errors[f.name])} aria-describedby={errors[f.name] ? `${id}${f.name}e` : undefined}
                        onChange={(e) => { keep({ ...values, [f.name]: e.target.value }); if (errors[f.name]) setErrors({ ...errors, [f.name]: "" }) }}
                        className="mt-0.5 block h-11 w-full border-b-[1.5px] border-[#2a2214]/45 bg-transparent text-[17px] font-normal outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#76684c] focus:border-[#1f4fd8] focus:shadow-[0_1.500px_0_#1f4fd8] aria-invalid:border-[#c2300f]" />
                      {errors[f.name] ? <span id={`${id}${f.name}e`} role="alert" className="mt-1 block text-[14px] font-medium text-[#b22a0b]">{errors[f.name]}</span> : null}
                    </div>
                  ))}
                  {failed && open ? <p role="alert" className="text-[14px] font-medium text-[#b22a0b]">It did not go through. Nothing is lost, so try again.</p> : null}
                  <button type="submit" disabled={busy} className="mt-1 min-h-12 rounded-[calc(var(--radius)*1.100)] bg-[#2a2214] text-[16px] font-semibold text-[#fffdf6] outline-offset-3 outline-[#2a2214] transition-[scale,opacity] duration-150 ease-out active:scale-[0.98] disabled:opacity-60">{busy ? "Sending" : i === steps.length - 1 ? send : "Next"}</button>
                </div>
              </Leaf>
            </div>
          )
        })}
        {/* Folded shut, it is closed with wax. */}
        <AnimatePresence>
          {sent ? (
            <motion.span aria-hidden initial={still ? false : { scale: 2.3, opacity: 0, rotate: -34 }} animate={{ scale: 1, opacity: 1, rotate: -10 }} exit={{ scale: 0.8, opacity: 0, transition: { duration: 0.12 } }} transition={still ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 23, delay: 0.42, opacity: { duration: 0.1, delay: 0.42 } }} className="absolute -bottom-[52px] left-1/2 z-20 -ml-[37px] block size-[74px]">
              <svg viewBox="0 0 74 74" className="size-full overflow-visible"><defs><radialGradient id={`${id}w`} cx=".34" cy=".26" r=".85"><stop stopColor="#ff8a70" /><stop offset=".34" stopColor="#d62a18" /><stop offset="1" stopColor="#7c0d08" /></radialGradient></defs>
                <path d="M37 2c8-1 11 4 18 7s14 5 15 13-3 11-2 18-2 15-9 18-10 1-17 7-14 7-21 2-13-3-17-11 1-12-1-19S-1 24 6 16 16 11 22 7 30 3 37 2z" fill={`url(#${id}w)`} style={{ filter: "drop-shadow(0 5px 5px #0008)" }} />
                <circle cx="36" cy="37" r="22" fill="#a81509" /><path d="M14.500 40a22 22 0 0 0 43 0" fill="none" stroke="#ffb09a" strokeOpacity=".8" strokeWidth="1.600" /><path d="M15 33a22 22 0 0 1 42 0" fill="none" stroke="#5a0703" strokeWidth="2.200" />
                <path d="m26 38 7 7 14-16" fill="none" stroke="#5a0703" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><path d="m26 37 7 7 14-16" fill="none" stroke="#f0674f" strokeWidth="3.600" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>
      <p role="status" className={`absolute inset-x-0 top-full pt-[68px] text-center text-[16px] font-medium text-foreground transition-opacity duration-300 ${sent ? "opacity-100 delay-500" : "opacity-0"}`}>{sent ? done : ""}</p>
    </form>
  )
}
