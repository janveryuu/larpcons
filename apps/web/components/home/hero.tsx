"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import { animate } from "motion/react"
import type { IconPath } from "@shipcons/react"
import Link from "next/link"
import { ButtonLink } from "@/components/button"
import { Command } from "@/components/copy"
import { Glyph } from "@/components/glyph"
import { faces } from "@/components/home/faces"
import { LiveIcon } from "@/components/live-icon"
import softDuo from "@/lib/generated/soft-duo.json"
import type * as Live from "@/lib/live"
import { COMPONENTS } from "@/lib/components"
import { ROUND, setLook, useLook } from "@/lib/look"
import { SITE } from "@/lib/site"
import { SlabStack } from "@/registry/motion/slab-stack"

const SHOWN = ["bell", "folder", "camera", "calendar", "heart", "lock", "music", "gift", "home"] as const
const baked = softDuo as unknown as Record<string, IconPath[]>

export function Hero() {
  const { round } = useLook()
  const [engine, setEngine] = useState<typeof Live>()
  const [show, setShow] = useState<number | null>(null)
  const running = useRef<{ stop: () => void }>(undefined)

  useEffect(() => {
    let gone = false
    import("@/lib/live").then((live) => {
      if (gone) return
      setEngine(live)
      // Once per visit the control demonstrates itself: rounder, sharper, back to where it was.
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || sessionStorage.getItem("hero")) return
      sessionStorage.setItem("hero", "1")
      const from = Number(getComputedStyle(document.documentElement).getPropertyValue("--rond")) || ROUND
      running.current = animate(0, 1, {
        delay: 0.7,
        duration: 2.4,
        ease: "linear",
        onUpdate: (t) => {
          const stops = [from, 100, 0, from]
          const at = Math.min(2.999, t * 3)
          const k = at % 1
          const eased = k * k * (3 - 2 * k)
          const i = Math.floor(at)
          setShow(stops[i]! + (stops[i + 1]! - stops[i]!) * eased)
        },
        onComplete: () => setShow(null),
      })
    }).catch(() => undefined) // The baked icons stay in place.
    return () => {
      gone = true
      running.current?.stop()
    }
  }, [])

  const at = show ?? round
  const pick = (value: number): void => {
    running.current?.stop()
    setShow(null)
    setLook({ round: value })
  }
  const fill = `calc(${at}% + ${(0.5 - at / 100) * 34}px)`

  return (
    <section
      className="border-b"
      style={{ "--rond": at, "--radius": "calc(var(--rond) * 0.2px)", fontVariationSettings: '"ROND" var(--rond)' } as CSSProperties}
    >
      <div className="wrap pt-[clamp(32px,3.2vw,56px)] mid:text-center">
        <h1 className="display text-[clamp(42px,6.4vw,112px)] -ml-[0.035em] mid:ml-0">
          <span className="rise block">Icons, type and motion</span>
          <span className="rise block" style={{ "--i": 1 } as CSSProperties}>that share one shape</span>
        </h1>
        <div className="grid gap-6 pt-[clamp(20px,1.8vw,30px)] pb-2 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end mid:justify-items-center mid:lg:grid-cols-1">
          <p className="lead max-w-[66ch]">
            125 animated icons, two typefaces, {COMPONENTS.length} motion components and three agent skills. Free and open source. Move the slider and everything changes together, this page included.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row mid:max-sm:w-full">
            <ButtonLink href="/icons">Browse icons</ButtonLink>
            <Command text={`npm install ${SITE.package}`} className="sm:w-[300px]" />
          </div>
        </div>
      </div>

      <div className="wrap grid justify-items-center overflow-x-clip pb-6">
        <SlabStack
          label="What is inside"
          linkAs={Link}
          size={0.8}
          defaultActive={1}
          slabs={faces(
            <div className="grid size-full grid-cols-3 place-items-center p-7">
              {SHOWN.map((name) => <span key={name} className="size-[54px]">{engine ? <LiveIcon parts={engine.drawDuo(name, at / 100)} gap={engine.GAP} /> : <Glyph paths={baked[name]!} size="100%" />}</span>)}
            </div>,
          )}
        />
      </div>

      <div className="border-t">
        <div className="wrap grid grid-cols-[auto_1fr_auto] items-center gap-x-5 py-3 sm:gap-x-8 sm:py-5">
          <label htmlFor="roundness" className="display text-[clamp(22px,2vw,30px)]">Roundness</label>
          <input
            id="roundness"
            type="range"
            min={0}
            max={100}
            value={Math.round(at)}
            onPointerDown={() => running.current?.stop()}
            onChange={(e) => pick(Number(e.target.value))}
            className="range"
            style={{ "--fill": fill, "--thumb": "34px" } as CSSProperties}
          />
          <output htmlFor="roundness" className="display w-[2.1em] text-right text-[clamp(28px,3.4vw,52px)] tabular-nums">{Math.round(at)}</output>
        </div>
      </div>
    </section>
  )
}
