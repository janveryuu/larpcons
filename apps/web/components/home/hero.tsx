"use client"

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react"
import { ButtonLink } from "@/components/button"
import { Machine } from "@/components/home/machine"
import room from "@/components/home/machine.module.css"
import { Stop } from "@/components/home/stop"
import { COLLECTIONS, type Collection } from "@/lib/collections"
import { COMPONENTS } from "@/lib/components"
import { setTour } from "@/lib/look"
import { useSeen } from "@/lib/use-seen"
import { useStill } from "@/lib/use-still"

const FULL = 0.62 // By this share of the pinned scroll the screen has become the page
const clamp = (v: number): number => Math.min(1, Math.max(0, v))

export function Hero() {
  const still = useStill()
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const fit = useRef({ x: 0, y: 0, scale: 1, origin: "50% 50%" })
  const [loaded, setLoaded] = useState<Collection | null>(null)
  const [awake, setAwake] = useState(true)
  const seen = useSeen(stage, 0.3)
  const { scrollYProgress: p } = useScroll({ target: track, offset: ["start start", "end end"] })
  const page = useScroll()

  // One key presses itself, so the machine shows what it does.
  useEffect(() => {
    if (!seen) return
    const timer = setTimeout(() => setLoaded((now) => now ?? COLLECTIONS[4]), 900)
    return () => clearTimeout(timer)
  }, [seen])
  // The colour of the cartridge is the colour of the section you scroll into.
  useEffect(() => {
    const root = document.documentElement
    if (loaded) {
      root.style.setProperty("--loaded", loaded.color)
      root.style.setProperty("--loaded-ink", loaded.ink)
    }
  }, [loaded])

  useMotionValueEvent(page.scrollYProgress, "change", (v) => setTour(Math.round(clamp(v) * 100)))
  useEffect(() => {
    setTour(Math.round(clamp(page.scrollYProgress.get()) * 100))
    return () => setTour(null)
  }, [page.scrollYProgress])

  // Where the screen sits, and how much it has to grow to cover the window.
  const measure = useCallback(() => {
    const box = stage.current
    const glass = screen.current
    if (!box || !glass) return
    let x = glass.offsetWidth / 2
    let y = glass.offsetHeight / 2
    for (let el: HTMLElement | null = glass; el && el !== box; el = el.offsetParent as HTMLElement | null) {
      x += el.offsetLeft
      y += el.offsetTop
    }
    const zoom = box.querySelector<HTMLElement>("[data-zoom]")!
    fit.current = {
      x: box.offsetWidth / 2 - x,
      y: box.offsetHeight / 2 - y,
      scale: Math.max(box.offsetWidth / glass.offsetWidth, box.offsetHeight / glass.offsetHeight) * 1.12,
      origin: `${x - zoom.offsetLeft}px ${y - zoom.offsetTop}px`,
    }
    zoom.style.transformOrigin = fit.current.origin
  }, [])
  useEffect(() => {
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(stage.current!)
    return () => watch.disconnect()
  }, [measure])

  useMotionValueEvent(p, "change", (v) => setAwake(v < 0.3))

  const transform = useTransform(p, (v) => {
    const t = clamp(v / FULL)
    if (still || t === 0) return "none"
    const move = t * t * (3 - 2 * t)
    const { x, y, scale } = fit.current
    return `translate3d(${x * move}px, ${y * move}px, 0) scale(${scale ** (t ** 1.5)})`
  })
  const away = useTransform(p, (v) => (still ? 1 : 1 - clamp(v / 0.2)))
  const lift = useTransform(p, (v) => (still ? 0 : -90 * clamp(v / 0.24)))
  const flood = useTransform(p, (v) => (still ? 0 : clamp((v - FULL * 0.76) / (FULL * 0.22))))

  return (
    <Stop at={0}>
      <section ref={track} aria-label="Larpcons" className="hero-track relative">
        <div ref={stage} className="hero-stage flex flex-col overflow-clip">
          <motion.div style={{ opacity: away, y: lift }} className="wrap relative z-1 shrink-0 pt-[clamp(20px,3.4svh,44px)] text-center">
            <h1 className="display text-[clamp(38px,min(6.2vw,10.4svh),104px)] md:portrait:text-[8.6vw]">
              <span className="rise block">Icons, fonts and motion</span>
              <span className="rise block" style={{ "--i": 1 } as CSSProperties}>that share one shape</span>
            </h1>
            <p className="lead mx-auto mt-[clamp(12px,1.8svh,20px)] max-w-[58ch]">125 animated icons, two fonts, {COMPONENTS.length} components and three agent skills. Free and open source.</p>
            <div className="mt-[clamp(14px,2svh,22px)] flex flex-wrap justify-center gap-3">
              <ButtonLink href="/motion">Browse components</ButtonLink>
              <ButtonLink href="/icons" kind="quiet">Browse icons</ButtonLink>
            </div>
          </motion.div>
          <motion.div data-zoom style={{ transform }} className={`${room.room} mx-auto mt-[clamp(8px,2svh,24px)] mb-[clamp(10px,2.4svh,28px)] min-h-0 w-full max-w-[1240px] flex-1`}>
            <Machine loaded={loaded} onLoad={setLoaded} screen={screen} awake={awake} />
          </motion.div>
          <motion.div aria-hidden style={{ opacity: flood }} className="pointer-events-none absolute inset-0 z-2 bg-(--loaded)" />
        </div>
      </section>
    </Stop>
  )
}
