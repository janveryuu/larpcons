"use client"

import { useState } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { WindowSeat } from "@/registry/motion/window-seat"

const STOPS = [0.68, 0.94, 0.06, 0.4]

export default function Demo() {
  const [value, setValue] = useState(0.68)
  useAutoplay(() => setValue((now) => STOPS[(STOPS.indexOf(now) + 1) % STOPS.length]!), 3600, 2200)
  return <WindowSeat from={{ code: "MNL", city: "Manila" }} to={{ code: "NRT", city: "Tokyo" }} minutes={250} value={value} onValueChange={setValue} />
}
