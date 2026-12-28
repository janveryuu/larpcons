"use client"

import { Hourglass } from "@/registry/motion/hourglass"

export default function Demo() {
  return <Hourglass seconds={12} action="Send a new code" waiting={(left) => `New code in ${left} s`} onRetry={() => undefined} />
}
