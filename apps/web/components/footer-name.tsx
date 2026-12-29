"use client"

import { usePathname } from "next/navigation"
import { useRef, type CSSProperties } from "react"
import { motion } from "motion/react"
import { COLLECTIONS } from "@/lib/collections"
import { useSeen } from "@/lib/use-seen"
import { useStill } from "@/lib/use-still"

/** The name drops in as eight letters. Each has the colour of its key on the homepage. */
export function FooterName() {
  const still = useStill()
  const line = useRef<HTMLParagraphElement>(null)
  const seen = useSeen(line, 0.35)
  const home = usePathname() === "/"
  return (
    <motion.p ref={line} initial={still ? false : "up"} animate={still || seen ? "down" : "up"} className={`display -mb-[0.12em] flex justify-center leading-[0.86] select-none ${home ? "stop" : ""}`} style={{ fontSize: "min(23.6vw, 362px)", "--stop": 100 } as CSSProperties}>
      {COLLECTIONS.map((c, i) => (
        <motion.span
          key={c.letter}
          variants={{ up: { y: "-112%", rotate: i % 2 ? 9 : -9 }, down: { y: 0, rotate: 0 } }}
          transition={{ type: "spring", stiffness: 210, damping: 15, delay: i * 0.06 }}
          className="footer-letter"
          style={{ "--c": c.color } as CSSProperties}
        >
          {c.letter.toLowerCase()}
        </motion.span>
      ))}
    </motion.p>
  )
}
