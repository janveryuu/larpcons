"use client"

import { useRef, type ReactNode } from "react"
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react"
import type { IconPath } from "@larpcons/react"
import { useStill } from "@/lib/use-still"
import drawings from "@/lib/generated/soft-solid.json"

const PATHS = (drawings as unknown as Record<string, IconPath[]>).calendar!
const RULES = [
  ["24", "units in the grid", "The shape fills about 20 of them, so mixed icons look the same size in a row."],
  ["3", "tones, one colour", "Lit, body and shade are all your text colour. Change it once and the whole icon follows."],
  ["4", "styles from one set of parts", "Solid, Glass, Cut and Line share every point, so you can mix them in one product."],
  ["1", "drawing per icon", "Sharp, soft and round come from the same points, so no version drifts from the others."],
]

function Layer({ index, open, children }: { index: number; open: MotionValue<number>; children: ReactNode }) {
  const z = useTransform(open, (v) => v * index * 74)
  return <motion.div style={{ z }} className="absolute inset-0 [transform-style:preserve-3d]">{children}</motion.div>
}

export function Anatomy() {
  const ref = useRef<HTMLDivElement>(null)
  const still = useStill()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "center 0.5"] })
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 28 })
  const open = useTransform(smooth, (v) => (still ? 1 : v))
  const rotateX = useTransform(open, (v) => v * 56)
  const rotateZ = useTransform(open, (v) => v * -42)
  const scale = useTransform(open, (v) => 1 - v * 0.24)
  const y = useTransform(open, (v) => v * 70)

  return (
    <section aria-labelledby="anatomy" className="border-b">
      <div className="wrap grid items-center gap-12 py-[clamp(56px,7vw,112px)] lg:gap-x-20 lg:gap-y-10 justify-items-center text-center">
          <h2 id="anatomy" className="display display-2 self-end max-w-[14ch]">Four rules hold the set together</h2>
          <dl className="self-start order-last grid w-full sm:grid-cols-2 lg:grid-cols-4">
            {RULES.map(([value, unit, note]) => (
              <div key={unit} className="border-t px-5 py-7">
                <dt className="display text-[clamp(34px,3.6vw,54px)] pb-3">{value}</dt>
                <dd><strong className="font-semibold">{unit}</strong><span className="mt-0.5 block text-muted-foreground mx-auto max-w-[30ch]">{note}</span></dd>
              </div>
            ))}
          </dl>
        <div ref={ref} aria-hidden className="grid aspect-square place-items-center overflow-visible [perspective:1800px] -mt-8 -mb-4 w-full max-w-[620px]">
          <motion.div style={{ rotateX, rotateZ, scale, y }} className="relative aspect-square w-[82%] [transform-style:preserve-3d]">
            <Layer index={0} open={open}>
              <svg viewBox="0 0 24 24" className="size-full overflow-visible text-foreground">
                {Array.from({ length: 25 }, (_, i) => (
                  <g key={i} stroke="currentColor" strokeWidth={i % 12 === 0 ? 0.07 : 0.03} opacity={i % 12 === 0 ? 0.6 : 0.3}>
                    <path d={`M${i} 0V24`} /><path d={`M0 ${i}H24`} />
                  </g>
                ))}
                <circle cx="12" cy="12" r="10.2" fill="none" stroke="currentColor" strokeWidth="0.05" opacity="0.5" />
              </svg>
            </Layer>
            {[PATHS.filter((p) => p[1]), PATHS.filter((p) => !p[1])].map((paths, i) => (
              <Layer key={i} index={i + 1} open={open}>
                <svg viewBox="0 0 24 24" fill="currentColor" className="size-full text-[#ff5a2b]">{paths.map(([d, tone]) => <path key={d} d={d} opacity={[1, 0.5, 0.26][tone ?? 0]} />)}</svg>
              </Layer>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
