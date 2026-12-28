"use client"

import { WindTimer } from "@/registry/motion/wind-timer"

export default function Demo() {
  return <WindTimer unit="second" defaultValue={12} label="Seconds" />
}
