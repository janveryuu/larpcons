"use client"

import { useState } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { StarSticker } from "@/registry/motion/star-sticker"

export default function Demo() {
  const [starred, setStarred] = useState(false)
  useAutoplay(() => setStarred((now) => !now), 3000, 1000)
  return <StarSticker count={2489} starred={starred} onStarredChange={setStarred} label="Star on GitHub" />
}
