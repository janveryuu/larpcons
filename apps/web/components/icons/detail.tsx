"use client"

import { useState } from "react"
import type { IconPath, IconVariant } from "@larpcons/react"
import { IconActions } from "@/components/icons/actions"
import { SizeSlider, StylePicker, Swatches } from "@/components/icons/controls"
import { Stage } from "@/components/icons/stage"
import { RoundSlider } from "@/components/round-slider"
import type { IconMeta } from "@/lib/icons"
import { useLook, useStep, type Step } from "@/lib/look"

export function IconDetail({ icon, drawings }: { icon: IconMeta; drawings: Record<Step, Record<IconVariant, IconPath[]>> }) {
  const { variant } = useLook()
  const [size, setSize] = useState(24)
  const [color, setColor] = useState("")
  const paths = drawings[useStep()][variant]
  return (
    <div className="mt-2 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10">
      <Stage paths={paths} variant={variant} name={icon.name} color={color} className="overflow-hidden rounded-xl max-lg:aspect-[1.3] lg:aspect-auto lg:min-h-[640px] [&>[data-art]]:size-[min(56%,420px)]" />
      <div className="grid content-start gap-5">
        <div>
          <h1 className="display display-2 first-letter:uppercase">{icon.name.replace(/-/g, " ")}</h1>
          <p className="mt-3 text-muted-foreground">Also found as {icon.tags.join(", ")}</p>
        </div>
        <StylePicker />
        <div className="grid grid-cols-2 gap-x-6">
          <div><p className="text-[13px] text-muted-foreground">Roundness</p><RoundSlider thumb={20} /></div>
          <div><p className="text-[13px] text-muted-foreground">Size</p><SizeSlider value={size} onChange={setSize} /></div>
          <div className="col-span-2"><p className="text-[13px] text-muted-foreground">Colour</p><Swatches value={color} onChange={setColor} /></div>
        </div>
        <IconActions icon={icon} paths={paths} variant={variant} size={size} color={color} />
      </div>
    </div>
  )
}
