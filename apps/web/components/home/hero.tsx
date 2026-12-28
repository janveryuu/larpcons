"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import { animate } from "motion/react"
import type { IconPath } from "@shipcons/react"
import { ButtonLink } from "@/components/button"
import { Command } from "@/components/copy"
import { Glyph } from "@/components/glyph"
import { LiveIcon } from "@/components/live-icon"
import softDuo from "@/lib/generated/soft-duo.json"
import type * as Live from "@/lib/live"
import { ROUND, setLook, useLook } from "@/lib/look"
import { SITE } from "@/lib/site"

const SHOWN = ["bell", "folder", "camera", "calendar", "chat", "lock", "music", "gift", "shield", "home"] as const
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
      <div className="wrap pt-[clamp(36px,5vw,76px)] mid:text-center">
        <h1 className="display display-1 -ml-[0.035em] mid:ml-0">
          <span className="rise block">Icons, type and motion</span>
          <span className="rise block" style={{ "--i": 1 } as CSSProperties}>that share one shape</span>
        </h1>
        <div className="rise grid gap-6 pt-[clamp(24px,3vw,44px)] pb-[clamp(28px,3.4vw,52px)] lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end mid:justify-items-center mid:lg:grid-cols-1" style={{ "--i": 2 } as CSSProperties}>
          <p className="lead max-w-[52ch]">
            125 animated icons, two typefaces, 12 motion components and three agent skills. Free and open source. Move the slider and everything changes together, this page included.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row mid:max-sm:w-full">
            <ButtonLink href="/icons">Browse icons</ButtonLink>
            <Command text={`npm install ${SITE.package}`} className="sm:w-[300px]" />
          </div>
        </div>
      </div>

      <div className="border-t">
        <ul className="wrap grid grid-cols-5 !px-0 lg:grid-cols-10 xl:!px-[clamp(16px,3.4vw,48px)]">
          {SHOWN.map((name, i) => (
            <li key={name} className="-mr-px grid aspect-square place-items-center border-r border-b lg:border-b-0 xl:first:border-l">
              <span className="rise block w-[46%]" style={{ "--i": 4 + i * 0.6 } as CSSProperties}>
                {engine ? <LiveIcon parts={engine.drawDuo(name, at / 100)} gap={engine.GAP} /> : <Glyph paths={baked[name]!} size="100%" />}
              </span>
            </li>
          ))}
        </ul>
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
