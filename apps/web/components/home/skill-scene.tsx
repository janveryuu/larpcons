"use client"

import { useRef, useState } from "react"
import { useMotionValueEvent, useScroll } from "motion/react"
import { collection } from "@/lib/collections"
import invoice from "@/lib/generated/invoice.json"
import { useRound } from "@/lib/look"
import { useStill } from "@/lib/use-still"

const ASK = "Draw an icon for an invoice."
const { color, ink } = collection("Reveals")
const clamp = (v: number): number => Math.min(1, Math.max(0, v))

/** A request types itself, the skill's own checker answers, and the icon it is about draws beside it. */
export function SkillScene() {
  const still = useStill()
  const box = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: box, offset: ["start 0.8", "end 0.86"] })
  const [step, setStep] = useState(0)
  useMotionValueEvent(scrollYProgress, "change", (v) => setStep(Math.round(v * 100)))
  const at = still ? 1 : step / 100
  const typed = Math.round(clamp(at / 0.3) * ASK.length)
  const lines = invoice.lines
  const shown = Math.floor(clamp((at - 0.42) / 0.5) * lines.length)
  const outline = clamp((at - 0.3) / 0.34)
  const filled = at > 0.66
  const paths = invoice.paths[Math.round(useRound() / 10)]!

  return (
    <div ref={box} className="mt-12 grid overflow-hidden rounded-[calc(var(--rond)*0.44px)] lg:grid-cols-[1.15fr_1fr]">
      <div className="flex min-w-0 flex-col justify-center bg-[#17171b] p-6 font-mono text-[13px] leading-[1.9] text-[#f1f1f1] sm:p-9 sm:text-[15px] xl:text-[17px] lg:px-12">
        <p className="sr-only">You ask: {ASK} The checker answers: {lines.join(". ")}</p>
        <div aria-hidden>
          <p className="min-h-[2lh] sm:min-h-[1lh]"><span className="text-[#f5c21b]">&gt; </span>{ASK.slice(0, typed)}<span className="ml-px inline-block h-[1.1em] w-[0.55em] translate-y-[0.18em] bg-current" /></p>
          <ul className="mt-5">
            {lines.map((line, i) => (
              <li key={line} className={`flex gap-3 transition-[opacity,translate] duration-300 ease-out ${i < shown || at === 1 ? "" : "translate-y-2 opacity-0"} ${i === lines.length - 1 ? "mt-5 text-[#3ddb94]" : ""}`}>
                <span className="text-[#3ddb94]">{i === lines.length - 1 ? "PASS" : "ok"}</span><span className="min-w-0">{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div aria-hidden className="grid place-items-center p-8" style={{ background: color, color: ink }}>
        <svg viewBox="-0.100 -0.100 24.200 24.200" className="w-full max-w-[330px] overflow-visible" fill="currentColor">
          <g stroke="currentColor" strokeWidth="0.04" opacity={filled ? 0.16 : 0.42} className="transition-opacity duration-500">
            {Array.from({ length: 25 }, (_, i) => <path key={i} d={`M${i} 0V24M0 ${i}H24`} />)}
          </g>
          {paths.map(([d, back], i) => (
            <g key={i} className={`transition-[translate] duration-500 ease-[cubic-bezier(0.3,1.9,0.5,1)] ${filled || back ? "" : "-translate-x-[0.6px]"}`}>
              <path d={d as string} stroke="currentColor" strokeWidth="0.16" fill="none" pathLength="1" strokeDasharray="1.001" strokeDashoffset={1 - clamp(outline * 1.4 - i * 0.4)} opacity={outline && !filled ? 1 : 0} className="transition-opacity duration-500" />
              <path d={d as string} fillRule="evenodd" opacity={filled ? (back ? 0.38 : 1) : 0} className="transition-opacity duration-500" style={{ transitionDelay: `${i * 120}ms` }} />
            </g>
          ))}
        </svg>
      </div>
    </div>
  )
}
