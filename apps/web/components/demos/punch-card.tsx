"use client"

import { useState } from "react"
import { Icon } from "@/components/glyph"
import { useAutoplay } from "@/lib/autoplay"
import { PunchCard } from "@/registry/motion/punch-card"

export default function Demo() {
  const [value, setValue] = useState(6)
  useAutoplay(() => setValue(value < 10 ? value + 1 : 0), 900, 600)
  return <PunchCard value={value} onValueChange={setValue} title="Coffee club" reward="Your next coffee is free" rewardIcon={<Icon name="star" size={22} live={false} />} action="Add a coffee" claimAction="Use my free coffee" />
}
