"use client"

import { Icon, type UiName } from "@/components/glyph"
import { SlideReel } from "@/registry/motion/slide-reel"

const SLIDES: [UiName, string][] = [["sun", "Morning"], ["camera", "Market"], ["cloud", "Noon"], ["music", "Rehearsal"], ["globe", "Harbour"], ["home", "Home"], ["moon", "Night"]]

export default function Demo() {
  return <SlideReel label="One day" slides={SLIDES.map(([icon, label]) => ({ id: icon, label, content: <span className="grid size-full place-items-center"><Icon name={icon} size={58} live={false} /></span> }))} />
}
