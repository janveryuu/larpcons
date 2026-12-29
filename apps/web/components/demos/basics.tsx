"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Button, buttonClass } from "@/components/button"
import { Icon, type UiName } from "@/components/glyph"
import { useAutoplay } from "@/lib/autoplay"
import { CopyButton } from "@/registry/motion/copy-button"
import { NumberRoll } from "@/registry/motion/number-roll"
import { Sheet } from "@/registry/motion/sheet"
import { Bone, SkeletonSwap } from "@/registry/motion/skeleton-swap"

export function Roll() {
  const [value, setValue] = useState(998)
  const turn = useRef(0)
  useAutoplay(() => setValue([999, 1000, 2275, 2274, 48210, 998][turn.current++ % 6]!), 1300, 700)
  const add = (by: number) => (): void => setValue((n) => Math.max(0, n + by))
  return (
    <div className="flex flex-col items-center gap-5">
      <NumberRoll value={value} format={{ style: "currency", currency: "PHP", maximumFractionDigits: 0 }} className="display text-[clamp(44px,5vw,72px)]" />
      <div className="flex gap-2">
        <Button kind="quiet" aria-label="Take 1 away" onClick={add(-1)} className="px-3.5"><Icon name="minus" /></Button>
        <Button kind="quiet" aria-label="Add 1" onClick={add(1)} className="px-3.5"><Icon name="plus" /></Button>
        <Button kind="quiet" onClick={add(1275)}>Add 1,275</Button>
      </div>
    </div>
  )
}

export function SheetDemo() {
  return (
    <Sheet trigger={<button type="button" className={buttonClass("quiet")}>Open the sheet</button>} title="Share this file" description="Drag it down, or flick it.">
      <ul className="border-t">
        {([["link", "Copy link"], ["mail", "Send by email"], ["user", "Invite someone"]] as [UiName, string][]).map(([icon, label]) => (
          <li key={label} className="flex min-h-14 items-center gap-4 border-b"><Icon name={icon} size={22} />{label}</li>
        ))}
      </ul>
    </Sheet>
  )
}

export function Skeleton() {
  const [loading, setLoading] = useState(false)
  useAutoplay(() => setLoading(true), 3400, 900)
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoading(false), 1500)
    return () => clearTimeout(timer)
  }, [loading])
  return (
    <div className="flex w-full max-w-[360px] flex-col items-start gap-5">
      <SkeletonSwap
        loading={loading}
        className="w-full"
        skeleton={<div className="flex items-center gap-4"><Bone className="size-14" /><div className="flex-1"><Bone className="my-[3px] h-[18px] w-2/5" /><Bone className="my-[5px] h-3.5 w-4/5" /></div></div>}
      >
        <div className="flex items-center gap-4">
          <span className="grid size-14 place-items-center rounded-md bg-primary text-primary-foreground"><Icon name="music" size={28} /></span>
          <div><p className="leading-6 font-semibold">Field notes</p><p className="text-[15px] leading-6 text-muted-foreground">12 recordings, updated today</p></div>
        </div>
      </SkeletonSwap>
      <Button kind="quiet" disabled={loading} onClick={() => setLoading(true)}>{loading ? "Loading" : "Load again"}</Button>
    </div>
  )
}

export const Copy = (): ReactNode => <CopyButton text="npm install motion" />
