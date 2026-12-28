"use client"

import { useState } from "react"
import { Icon } from "@/components/glyph"
import { PunchCard } from "@/registry/motion/punch-card"

export default function Demo() {
  const [value, setValue] = useState(6)
  return <PunchCard value={value} onValueChange={setValue} title="Coffee club" reward="Your next coffee is free" rewardIcon={<Icon name="star" size={20} live={false} />} action="Add a coffee" claimAction="Use my free coffee" />
}
