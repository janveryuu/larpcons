"use client"

import dynamic from "next/dynamic"
import type { ComponentType } from "react"

const loading = () => <div aria-hidden className="h-64 w-56 rounded-lg bg-muted" />
const basic = (name: Exclude<keyof typeof import("@/components/demos/basics"), "default">) =>
  dynamic(() => import("@/components/demos/basics").then((m) => m[name] as ComponentType), { loading })

// Each demo is its own download, so a page only pays for what it shows.
const DEMOS: Record<string, ComponentType> = {
  "prism-sign": dynamic(() => import("@/components/demos/prism-sign"), { loading }),
  "air-tube": dynamic(() => import("@/components/demos/air-tube"), { loading }),
  "folding-map": dynamic(() => import("@/components/demos/folding-map"), { loading }),
  "fountain-pen": dynamic(() => import("@/components/demos/fountain-pen"), { loading }),
  "party-popper": dynamic(() => import("@/components/demos/party-popper"), { loading }),
  "photo-month": dynamic(() => import("@/components/demos/photo-month"), { loading }),
  "star-sticker": dynamic(() => import("@/components/demos/star-sticker"), { loading }),
  "price-tag": dynamic(() => import("@/components/demos/price-tag"), { loading }),
  "folding-form": dynamic(() => import("@/components/demos/folding-form"), { loading }),
  bellows: dynamic(() => import("@/components/demos/bellows"), { loading }),
  "icon-morph": dynamic(() => import("@/components/demos/icon-morph"), { loading }),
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
  "peel-note": dynamic(() => import("@/components/demos/peel-note"), { loading }),
  "punch-card": dynamic(() => import("@/components/demos/punch-card"), { loading }),
  zipper: dynamic(() => import("@/components/demos/zipper"), { loading }),
  "combo-lock": dynamic(() => import("@/components/demos/combo-lock"), { loading }),
  "wind-timer": dynamic(() => import("@/components/demos/wind-timer"), { loading }),
  cassette: dynamic(() => import("@/components/demos/cassette"), { loading }),
  "patch-cable": dynamic(() => import("@/components/demos/patch-cable"), { loading }),
  "morph-tabs": dynamic(() => import("@/components/demos/morph-tabs"), { loading }),
  "number-roll": basic("Roll"),
  "toast-stack": dynamic(() => import("@/components/demos/toast-stack"), { loading }),
  sheet: basic("SheetDemo"),
  dock: dynamic(() => import("@/components/demos/dock"), { loading }),
  "copy-button": basic("Copy"),
  "command-menu": dynamic(() => import("@/components/demos/command-menu"), { loading }),
  "skeleton-swap": basic("Skeleton"),
}

export function Demo({ slug }: { slug: string }) {
  const Show = DEMOS[slug]
  return Show ? <Show /> : null
}
