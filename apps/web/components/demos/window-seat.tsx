"use client"

import { WindowSeat } from "@/registry/motion/window-seat"

export default function Demo() {
  return <WindowSeat from={{ code: "MNL", city: "Manila" }} to={{ code: "NRT", city: "Tokyo" }} minutes={250} defaultValue={0.68} />
}
