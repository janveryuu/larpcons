"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"

type Phase = "idle" | "done" | "failed"
const WORDS: Record<Phase, string> = { idle: "Copy", done: "Copied", failed: "Copy failed" }

/** The mark is drawn, the width follows the word, and a blocked clipboard says so. */
export function CopyButton({ text, className = "" }: { text: string; className?: string }) {
  const [phase, setPhase] = useState<Phase>("idle")
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(text)
      setPhase("done")
    } catch {
      setPhase("failed")
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setPhase("idle"), 1600)
  }

  const word = { initial: { y: 10, opacity: 0, filter: "blur(3px)" }, animate: { y: 0, opacity: 1, filter: "blur(0px)" }, exit: { y: -10, opacity: 0, filter: "blur(3px)" } }
  return (
    <motion.button
      type="button"
      layout
      onClick={copy}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", duration: 0.38, bounce: 0.12 }}
      style={{ borderRadius: "var(--radius)" }}
      className={`inline-flex min-h-11 items-center gap-2.5 overflow-hidden border border-border bg-card px-4 text-[15px] font-medium text-card-foreground hover:bg-accent ${className}`}
    >
      <motion.svg layout="position" aria-hidden width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <AnimatePresence initial={false}>
          {phase === "done" ? (
            <motion.path key="check" d="M3.5 9.6 7.2 13.2 14.5 5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} />
          ) : phase === "failed" ? (
            <motion.path key="cross" d="M5 5l8 8M13 5l-8 8" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.28 }} />
          ) : (
            <motion.path key="copy" d="M6.5 6.5h8v8h-8zM11.5 3.5h-8v8" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }} transition={{ duration: 0.18 }} />
          )}
        </AnimatePresence>
      </motion.svg>
      <motion.span layout="position" aria-live="polite" className="grid">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span key={phase} {...word} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }} className="whitespace-nowrap">{WORDS[phase]}</motion.span>
        </AnimatePresence>
      </motion.span>
    </motion.button>
  )
}
