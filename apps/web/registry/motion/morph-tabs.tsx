"use client"

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { Tabs } from "@base-ui/react/tabs"
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"

export type MorphTab = { value: string; label: ReactNode; content?: ReactNode }

type MorphTabsProps = {
  tabs: MorphTab[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  label?: string
  /** Any CSS colours, from the top edge to the bottom. Light ones, because the words on it are dark */
  metal?: string[]
  className?: string
}

const MERCURY = ["#ffffff", "#f4f6f9", "#8f99a8", "#c6ced8", "#ffffff", "#7f8997"]

/** A drop of liquid metal marks the tab. It stretches towards your choice, leaves a bead behind, and swallows it again. */
export function MorphTabs({ tabs, value: given, defaultValue, onValueChange, label = "Sections", metal = MERCURY, className = "" }: MorphTabsProps) {
  const id = useId()
  const [own, setOwn] = useState(defaultValue ?? tabs[0]?.value)
  const value = given ?? own
  const list = useRef<HTMLDivElement>(null)
  const placed = useRef(false)
  const still = useReducedMotion()
  const left = useMotionValue(0)
  const right = useMotionValue(0)
  const width = useTransform([left, right], ([l, r]: number[]) => Math.max(8, r! - l!))
  // Pulled long, it gets thinner in the middle, because there is only so much of it.
  const rest = useRef(80)
  const thin = useTransform(width, (w) => Math.min(9, Math.max(0, (w - rest.current) / 11)))
  const tall = useTransform(thin, (t) => 44 - t * 2)
  const top = useTransform(thin, (t) => 6 + t)
  const bead = useMotionValue(0)
  const size = useMotionValue(0)
  const clipPath = useTransform([left, width], ([l, w]: number[]) => `inset(0px calc(100% - ${l! + w!}px) 0px ${l}px)`)

  useLayoutEffect(() => {
    const box = list.current
    if (!box) return
    const place = (jump: boolean): void => {
      const tab = box.querySelector<HTMLElement>("[role=tab][aria-selected=true]")
      if (!tab) return
      const l = tab.offsetLeft + 6, r = tab.offsetLeft + tab.offsetWidth - 6
      rest.current = r - l
      if (jump || still) { left.jump(l); right.jump(r); size.jump(0); return }
      const ahead = l > left.get()
      const lead = { type: "spring", stiffness: 480, damping: 35 } as const, trail = { type: "spring", stiffness: 190, damping: 21 } as const
      bead.jump((left.get() + right.get()) / 2)
      size.jump(17)
      animate(left, l, ahead ? trail : lead)
      animate(right, r, ahead ? lead : trail)
      animate(bead, (l + r) / 2, { type: "spring", stiffness: 120, damping: 19, delay: 0.13 })
      animate(size, 0, { duration: 0.6, ease: [0.5, 0, 0.8, 0.4] })
    }
    place(!placed.current)
    placed.current = true
    // An observer always reports once when it starts. That first report must not cut the movement short.
    let started = false
    const watch = new ResizeObserver(() => { if (started) place(true); started = true })
    watch.observe(box)
    return () => watch.disconnect()
  }, [value, left, right, bead, size, still])

  const cell = "flex min-h-14 flex-1 items-center justify-center px-4 text-[16px] font-semibold whitespace-nowrap"
  return (
    <Tabs.Root value={value} onValueChange={(next: string) => { setOwn(next); onValueChange?.(next) }} className={className}>
      <div className="relative rounded-full bg-[linear-gradient(180deg,#0b0c0e,#24262b)] shadow-[inset_0_3px_7px_#000c,inset_0_-1px_0_#ffffff2e,0_1px_0_#ffffff24]">
        <svg aria-hidden className="pointer-events-none absolute inset-0 z-1 size-full overflow-visible">
          <defs>
            <linearGradient id={`${id}m`} x1="0" y1="6" x2="0" y2="50" gradientUnits="userSpaceOnUse">{metal.map((c, i) => <stop key={i} offset={i / (metal.length - 1)} stopColor={c} />)}</linearGradient>
            {/* Blurring the shapes and sharpening the result makes close ones run together. Then the edge is lit. */}
            <filter id={`${id}f`} x="-10%" y="-40%" width="120%" height="190%" colorInterpolationFilters="sRGB">
              <feGaussianBlur in="SourceGraphic" stdDeviation="6" />
              <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 17 -7" result="drop" />
              <feGaussianBlur in="drop" stdDeviation="3.200" result="round" />
              <feSpecularLighting in="round" surfaceScale="7" specularConstant="1.100" specularExponent="34" lightingColor="#fff" result="spec"><feDistantLight azimuth="250" elevation="42" /></feSpecularLighting>
              <feDiffuseLighting in="round" surfaceScale="5" diffuseConstant="1.050" lightingColor="#fff" result="body"><feDistantLight azimuth="250" elevation="60" /></feDiffuseLighting>
              <feComposite in="drop" in2="body" operator="arithmetic" k1="1.060" result="lit" />
              <feComposite in="lit" in2="spec" operator="arithmetic" k2="1" k3=".42" />
              <feComposite in2="drop" operator="in" result="metal" />
              <feDropShadow in="drop" dx="0" dy="4" stdDeviation="3.500" floodColor="#000" floodOpacity=".7" result="under" />
              <feMerge><feMergeNode in="under" /><feMergeNode in="metal" /></feMerge>
            </filter>
          </defs>
          <g filter={`url(#${id}f)`} fill={`url(#${id}m)`}>
            <motion.rect x={left} y={top} width={width} height={tall} rx={22} />
            <motion.circle cx={bead} cy={28} r={size} />
          </g>
        </svg>
        <Tabs.List ref={list} aria-label={label} className="relative flex">
          {tabs.map((tab) => <Tabs.Tab key={tab.value} value={tab.value} className={`${cell} rounded-full text-[#c3c8d0] outline-offset-2 transition-colors duration-150 hover:text-white`}>{tab.label}</Tabs.Tab>)}
        </Tabs.List>
        {/* The same words in dark, cut to the metal, so letters stay sharp while its edge runs over them */}
        <motion.div aria-hidden style={{ clipPath }} className="pointer-events-none absolute inset-0 z-2 flex text-[#14171c]">
          {tabs.map((tab) => <span key={tab.value} className={cell}>{tab.label}</span>)}
        </motion.div>
      </div>
      {tabs.map((tab) =>
        tab.content ? (
          <Tabs.Panel key={tab.value} value={tab.value} className="pt-6 transition-[opacity,translate,filter] duration-300 ease-out data-starting-style:translate-y-1.5 data-starting-style:opacity-0 data-starting-style:blur-[2px] data-ending-style:hidden motion-reduce:transition-none">
            {tab.content}
          </Tabs.Panel>
        ) : null
      )}
    </Tabs.Root>
  )
}
