"use client"

import { useState } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { PrismSign } from "@/registry/motion/prism-sign"

export default function Demo() {
  const [index, setIndex] = useState(0)
  useAutoplay(() => setIndex((now) => now + 1), 3000, 1000)
  return (
    <PrismSign
      label="Shop news"
      width={299}
      index={index}
      onIndexChange={setIndex}
      messages={[
        { id: "sale", text: "Half price", note: "Boots, until Sunday", background: "linear-gradient(170deg, #ff7a3d, #f03a12)", ink: "#1d0500" },
        { id: "late", text: "Open late", note: "Fridays until 10", background: "linear-gradient(170deg, #2f66ff, #0b2fb8)", ink: "#ffffff" },
        { id: "new", text: "Just in", note: "42 winter coats", background: "linear-gradient(170deg, #fff8e8, #eadfc4)", ink: "#1a1712" },
      ]}
    />
  )
}
