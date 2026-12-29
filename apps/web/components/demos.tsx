"use client"

import dynamic from "next/dynamic"
import type { ComponentType } from "react"

const loading = () => <div aria-hidden className="h-64 w-56 rounded-lg bg-muted" />
const basic = (name: Exclude<keyof typeof import("@/components/demos/basics"), "default">) =>
  dynamic(() => import("@/components/demos/basics").then((m) => m[name] as ComponentType), { loading })

// Each demo is its own download, so a page only pays for what it shows.
const DEMOS: Record<string, ComponentType> = {
  "send-money": dynamic(() => import("@/components/demos/send-money"), { loading }),
  "daylight-clock": dynamic(() => import("@/components/demos/daylight-clock"), { loading }),
  "storage-tank": dynamic(() => import("@/components/demos/storage-tank"), { loading }),
  "foil-cards": dynamic(() => import("@/components/demos/foil-cards"), { loading }),
  "ferro-button": dynamic(() => import("@/components/demos/ferro-button"), { loading }),
  "window-weather": dynamic(() => import("@/components/demos/window-weather"), { loading }),
  "window-seat": dynamic(() => import("@/components/demos/window-seat"), { loading }),
  billfold: dynamic(() => import("@/components/demos/billfold"), { loading }),
  "cookie-jar": dynamic(() => import("@/components/demos/cookie-jar"), { loading }),
  "tear-ticket": dynamic(() => import("@/components/demos/tear-ticket"), { loading }),
  "swatch-fan": dynamic(() => import("@/components/demos/swatch-fan"), { loading }),
  thumbwheel: dynamic(() => import("@/components/demos/thumbwheel"), { loading }),
  "slab-stack": dynamic(() => import("@/components/demos/slab-stack"), { loading }),
  envelope: dynamic(() => import("@/components/demos/envelope"), { loading }),
  shredder: dynamic(() => import("@/components/demos/shredder"), { loading }),
  "rubber-stamp": dynamic(() => import("@/components/demos/rubber-stamp"), { loading }),
  "peel-note": dynamic(() => import("@/components/demos/peel-note"), { loading }),
  "day-pad": dynamic(() => import("@/components/demos/day-pad"), { loading }),
  matchbox: dynamic(() => import("@/components/demos/matchbox"), { loading }),
  "punch-card": dynamic(() => import("@/components/demos/punch-card"), { loading }),
  "door-sign": dynamic(() => import("@/components/demos/door-sign"), { loading }),
  "pull-cord": dynamic(() => import("@/components/demos/pull-cord"), { loading }),
  zipper: dynamic(() => import("@/components/demos/zipper"), { loading }),
  blinds: dynamic(() => import("@/components/demos/blinds"), { loading }),
  loupe: dynamic(() => import("@/components/demos/loupe"), { loading }),
  "combo-lock": dynamic(() => import("@/components/demos/combo-lock"), { loading }),
  "wind-timer": dynamic(() => import("@/components/demos/wind-timer"), { loading }),
  hourglass: dynamic(() => import("@/components/demos/hourglass"), { loading }),
  metronome: dynamic(() => import("@/components/demos/metronome"), { loading }),
  abacus: dynamic(() => import("@/components/demos/abacus"), { loading }),
  cassette: dynamic(() => import("@/components/demos/cassette"), { loading }),
  rolodex: dynamic(() => import("@/components/demos/rolodex"), { loading }),
  "slide-reel": dynamic(() => import("@/components/demos/slide-reel"), { loading }),
  "patch-cable": dynamic(() => import("@/components/demos/patch-cable"), { loading }),
  typewriter: dynamic(() => import("@/components/demos/typewriter"), { loading }),
  "balance-scale": dynamic(() => import("@/components/demos/balance-scale"), { loading }),
  "domino-steps": dynamic(() => import("@/components/demos/domino-steps"), { loading }),
  "slinky-pager": dynamic(() => import("@/components/demos/slinky-pager"), { loading }),
  "pop-up-card": dynamic(() => import("@/components/demos/pop-up-card"), { loading }),
  "hold-button": basic("Hold"),
  "morph-tabs": basic("Tabs"),
  "number-roll": basic("Roll"),
  "toast-stack": basic("Toasts"),
  sheet: basic("SheetDemo"),
  dock: basic("DockDemo"),
  "copy-button": basic("Copy"),
  "expanding-cards": basic("Cards"),
  "command-menu": basic("Commands"),
  "line-reveal": basic("Lines"),
  "detent-range": basic("Range"),
  "skeleton-swap": basic("Skeleton"),
}

export function Demo({ slug }: { slug: string }) {
  const Show = DEMOS[slug]
  return Show ? <Show /> : null
}
