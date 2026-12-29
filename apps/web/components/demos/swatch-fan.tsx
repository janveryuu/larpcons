"use client"

import { useState } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { SwatchFan } from "@/registry/motion/swatch-fan"

const TOUR = ["#ff7f1f", "#1fb481", "#7fd9ec", "#3b6cff", "#f04c86", "#f5b914"]

export default function Demo() {
  const [value, setValue] = useState("#ff7f1f")
  useAutoplay(() => setValue((now) => TOUR[(TOUR.indexOf(now) + 1) % TOUR.length]!), 2400)
  return <SwatchFan value={value} onValueChange={setValue} />
}
