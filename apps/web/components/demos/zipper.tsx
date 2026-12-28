"use client"

import { Icon, type UiName } from "@/components/glyph"
import { Zipper } from "@/registry/motion/zipper"

const INSIDE: UiName[] = ["camera", "music", "heart"]

export default function Demo() {
  return (
    <Zipper label="Zip" defaultValue={0.62}>
      <div className="flex gap-5">{INSIDE.map((name) => <Icon key={name} name={name} size={38} live={false} />)}</div>
    </Zipper>
  )
}
