"use client"

import Link from "next/link"
import { useRef, type CSSProperties } from "react"
import { motion, useInView, useScroll, useTransform } from "motion/react"
import { Demo } from "@/components/demos"
import { Icon } from "@/components/glyph"
import { collection } from "@/lib/collections"
import { COMPONENTS } from "@/lib/components"
import { useStill } from "@/lib/use-still"

// Column by column. Heights differ so the rows never line up like a table.
const COLUMNS = [
  [["zipper", 440], ["patch-cable", 400], ["combo-lock", 470], ["folding-map", 480]],
  [["cassette", 420], ["peel-note", 400], ["punch-card", 440], ["party-popper", 540]],
  [["wind-timer", 480], ["storage-tank", 480], ["dock", 380], ["envelope", 480]],
] as const

const ease = (t: number): number => 1 - (1 - Math.min(1, Math.max(0, t))) ** 2.2

/** One component on the colour of its collection. It leaves the centre of the screen and lands in its place. */
function Tile({ slug, height, side, row }: { slug: string; height: number; side: number; row: number }) {
  const still = useStill()
  const place = useRef<HTMLLIElement>(null)
  const near = useInView(place, { once: true, margin: "60% 0px" })
  const { scrollYProgress } = useScroll({ target: place, offset: ["start 1.1", "start 0.34"] })
  const transform = useTransform(scrollYProgress, (v) => {
    const away = 1 - ease(v)
    if (still || away < 0.0005) return "none"
    const tilt = side === 0 ? (row % 2 ? 9 : -9) : side * 17
    return `perspective(1400px) translate3d(${-side * 58 * away}%, ${away * 70}px, ${-620 * away}px) rotateX(${away * 46}deg) rotate(${tilt * away}deg)`
  })
  const item = COMPONENTS.find((c) => c.slug === slug)!
  const c = collection(item.group)
  const dark = c.ink === "#ffffff"
  const colors = {
    "--background": c.color, "--foreground": c.ink, "--muted-foreground": `color-mix(in srgb, ${c.ink} ${dark ? 96 : 82}%, ${c.color})`,
    "--muted": `color-mix(in srgb, ${c.ink} 12%, ${c.color})`, "--border": `color-mix(in srgb, ${c.ink} 24%, ${c.color})`, "--ring": c.ink,
    background: c.color, color: c.ink, minHeight: height,
  } as CSSProperties
  return (
    <li ref={place} className={row > 1 ? "max-md:hidden" : undefined}>
      <motion.div data-theme={dark ? "dark" : "light"} style={{ ...colors, transform }} className="flex flex-col overflow-clip rounded-[calc(var(--rond)*0.44px)] shadow-[0_24px_50px_-24px_#0008,0_0_0_1px_#00000014]">
        <div className="grid flex-1 place-items-center pt-8 pb-4 max-[400px]:[zoom:0.94] max-[375px]:[zoom:0.86] max-[340px]:[zoom:0.76] sm:px-3 [&>*]:max-w-full">{near ? <Demo slug={slug} /> : null}</div>
        <Link href={`/motion/${slug}`} className="group flex min-h-14 items-center justify-between px-5 text-[17px] font-semibold focus-visible:outline-offset-[-4px]">
          {item.name}
          <span className="transition-[translate] duration-300 ease-out group-hover:translate-x-1"><Icon name="arrow-right" live={false} /></span>
        </Link>
      </motion.div>
    </li>
  )
}

/** You scrolled into the screen, so this section keeps the colour of the cartridge that is in the console. */
export function Library() {
  return (
    <section aria-labelledby="motion" className="library relative z-10 overflow-x-clip bg-(--loaded) text-(--loaded-ink) transition-colors duration-500">
      <div className="wrap grid justify-items-center gap-7 pt-[clamp(72px,14svh,160px)] pb-[clamp(40px,6vw,88px)] text-center">
        <h2 id="motion" className="display display-2">Try the motion,<br />then take the code</h2>
        <Link href="/motion" className="inline-flex min-h-12 items-center rounded-control bg-(--loaded-ink) px-5 font-medium text-(--loaded) transition-[scale,opacity] duration-150 ease-out hover:opacity-88 focus-visible:outline-(--loaded-ink) active:scale-[0.97]">See all {COMPONENTS.length} components</Link>
      </div>
      <div className="wrap grid items-start gap-4 pb-[clamp(56px,8vw,120px)] md:grid-cols-2 md:gap-5 xl:grid-cols-3">
        {COLUMNS.map((tiles, i) => (
          <ul key={i} className={`grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 md:gap-5 ${i === 1 ? "md:mt-20" : ""} ${i === 2 ? "md:max-xl:hidden xl:mt-8" : ""}`}>
            {tiles.map(([slug, height], row) => <Tile key={slug} slug={slug} height={height} side={i - 1} row={row} />)}
          </ul>
        ))}
      </div>
    </section>
  )
}
