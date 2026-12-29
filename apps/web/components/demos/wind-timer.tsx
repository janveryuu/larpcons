"use client"

import { useRef } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { WindTimer, type TimerHandle } from "@/registry/motion/wind-timer"

const SET = [23, 4, 38, 3]

export default function Demo() {
  const timer = useRef<TimerHandle>(null)
  const turn = useRef(0)
  useAutoplay(() => timer.current?.wind(SET[turn.current++ % SET.length]!), 4300, 500)
  return <WindTimer ref={timer} unit="second" defaultValue={12} label="Seconds" />
}
