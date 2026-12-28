"use client"

import { useState } from "react"
import { Button } from "@/components/button"
import { Abacus } from "@/registry/motion/abacus"

export default function Demo() {
  const [value, setValue] = useState(368)
  const add = (by: number) => (): void => setValue((n) => (n + by + 1000) % 1000)
  return (
    <div className="grid justify-items-center gap-5">
      <Abacus value={value} onValueChange={setValue} />
      <div className="flex items-center gap-3">
        <Button kind="quiet" onClick={add(-1)} aria-label="Take 1 away" className="w-11 px-0">−</Button>
        <output className="display w-20 text-center text-[34px] tabular-nums">{value}</output>
        <Button kind="quiet" onClick={add(1)} aria-label="Add 1" className="w-11 px-0">+</Button>
      </div>
    </div>
  )
}
