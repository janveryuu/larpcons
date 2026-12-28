"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react"

const FACES = Array.from({ length: 10 }, (_, i) => i)

function Face({ n, at }: { n: number; at: MotionValue<number> }) {
  // Each face knows how far it is from the front, the short way round.
  const y = useTransform(at, (v) => {
    const away = (((n - v) % 10) + 10) % 10
    return `${(away > 5 ? away - 10 : away) * 100}%`
  })
  return <motion.span style={{ y }} className="absolute inset-0 flex justify-center">{n}</motion.span>
}

function Digit({ digit, up }: { digit: number; up: boolean }) {
  const goal = useRef(digit)
  const at = useSpring(digit, { stiffness: 190, damping: 26 })
  const still = useReducedMotion()
  useEffect(() => {
    const now = ((goal.current % 10) + 10) % 10
    if (now === digit) return
    // Count in the direction the whole number moved, so 9 to 10 rolls forward.
    goal.current += up ? (digit - now + 10) % 10 : -((now - digit + 10) % 10)
    if (still) at.jump(goal.current)
    else at.set(goal.current)
  }, [digit, up, at, still])
  return (
    <span className="relative inline-block h-[1.2em] overflow-clip leading-[1.2]">
      <span className="invisible">{digit}</span>
      {FACES.map((n) => <Face key={n} n={n} at={at} />)}
    </span>
  )
}

export function NumberRoll({ value, format, locale = "en", className = "" }: { value: number; format?: Intl.NumberFormatOptions; locale?: string; className?: string }) {
  // Remember the last value, so digits roll up when it grows and down when it falls.
  const [last, setLast] = useState({ value, up: true })
  if (last.value !== value) setLast({ value, up: value > last.value })
  const up = last.up
  const text = new Intl.NumberFormat(locale, format).format(value)
  const chars = Array.from(text)
  return (
    <span className={`inline-flex tabular-nums ${className}`}>
      <span className="sr-only">{text}</span>
      <AnimatePresence initial={false} mode="popLayout">
        {chars.map((char, i) => (
          <motion.span
            // Counted from the right, so each place keeps its own wheel as the number grows.
            key={`${chars.length - i}-${/\d/.test(char) ? "digit" : char}`}
            aria-hidden
            layout="position"
            initial={{ opacity: 0, y: "0.4em" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "-0.4em" }}
            transition={{ type: "spring", duration: 0.45, bounce: 0 }}
            className="inline-block h-[1.2em] leading-[1.2] whitespace-pre"
          >
            {/\d/.test(char) ? <Digit digit={Number(char)} up={up} /> : char}
          </motion.span>
        ))}
      </AnimatePresence>
    </span>
  )
}
