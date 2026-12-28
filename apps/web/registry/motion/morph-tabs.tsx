"use client"

import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { Tabs } from "@base-ui/react/tabs"
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion } from "motion/react"

export type MorphTab = { value: string; label: ReactNode; content?: ReactNode }

/** The pill's leading edge moves first and the trailing edge catches up, so it stretches towards the choice. */
export function MorphTabs({ tabs, defaultValue, onValueChange, label = "Sections", className = "" }: { tabs: MorphTab[]; defaultValue?: string; onValueChange?: (value: string) => void; label?: string; className?: string }) {
  const [value, setValue] = useState(defaultValue ?? tabs[0]?.value)
  const list = useRef<HTMLDivElement>(null)
  const placed = useRef(false)
  const still = useReducedMotion()
  const left = useMotionValue(0)
  const right = useMotionValue(0)
  const clipPath = useMotionTemplate`inset(4px ${right}px 4px ${left}px round max(0px, calc(var(--radius) - 3px)))`

  useLayoutEffect(() => {
    const box = list.current
    if (!box) return
    const place = (jump: boolean): void => {
      const tab = box.querySelector<HTMLElement>(`[role=tab][aria-selected=true]`)
      if (!tab) return
      const l = tab.offsetLeft + 4
      const r = box.clientWidth - tab.offsetLeft - tab.offsetWidth + 4
      if (jump || still) {
        left.jump(l)
        right.jump(r)
        return
      }
      const goingRight = l > left.get()
      const lead = { stiffness: 620, damping: 44 }
      const trail = { stiffness: 260, damping: 31 }
      for (const [edge, to, first] of [[left, l, !goingRight], [right, r, goingRight]] as const) {
        animate(edge, to, { type: "spring", ...(first ? lead : trail) })
      }
    }
    place(!placed.current)
    placed.current = true
    const watch = new ResizeObserver(() => place(true))
    watch.observe(box)
    return () => watch.disconnect()
  }, [value, left, right, still])

  const cell = "flex min-h-11 flex-1 items-center justify-center px-4 text-[15px] font-medium whitespace-nowrap"
  return (
    <Tabs.Root
      value={value}
      onValueChange={(next: string) => {
        setValue(next)
        onValueChange?.(next)
      }}
      className={className}
    >
      <div className="relative rounded-lg bg-muted">
        <Tabs.List ref={list} aria-label={label} className="relative flex">
          {tabs.map((tab) => (
            <Tabs.Tab key={tab.value} value={tab.value} className={`${cell} rounded-lg text-muted-foreground outline-offset-[-2px] transition-colors duration-150 hover:text-foreground`}>
              {tab.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        <motion.div aria-hidden style={{ clipPath }} className="pointer-events-none absolute inset-0 flex bg-primary text-primary-foreground">
          {tabs.map((tab) => <span key={tab.value} className={cell}>{tab.label}</span>)}
        </motion.div>
      </div>
      {tabs.map((tab) =>
        tab.content ? (
          <Tabs.Panel key={tab.value} value={tab.value} className="pt-5 transition-[opacity,translate,filter] duration-300 ease-out data-starting-style:translate-y-1.5 data-starting-style:opacity-0 data-starting-style:blur-[2px] data-ending-style:hidden">
            {tab.content}
          </Tabs.Panel>
        ) : null
      )}
    </Tabs.Root>
  )
}
