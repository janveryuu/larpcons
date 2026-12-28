"use client"

import { useState } from "react"
import type { IconPath, IconVariant } from "@shipcons/react"
import { Glyph } from "@/components/glyph"
import { IconActions } from "@/components/icons/actions"
import { Stage } from "@/components/icons/stage"
import { RoundSlider } from "@/components/round-slider"
import { Segmented } from "@/components/segmented"
import { STYLES, type IconMeta } from "@/lib/icons"
import { setLook, useLook, useStep, type Step } from "@/lib/look"

const SIZES = [16, 20, 24, 32, 48, 64]

export function IconDetail({ icon, drawings }: { icon: IconMeta; drawings: Record<Step, Record<IconVariant, IconPath[]>> }) {
  const { variant } = useLook()
  const [size, setSize] = useState(24)
  const paths = drawings[useStep()][variant]
  const name = icon.name.replace(/-/g, " ")
  return (
    <div className="mt-2 grid gap-8 md:grid-cols-2 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] lg:gap-16 mid:mx-auto mid:max-w-[460px] mid:gap-7 mid:md:grid-cols-1">
      <Stage paths={paths} variant={variant} name={icon.name} />
      <div className="flex max-w-[520px] flex-col gap-7">
        <div className="mid:text-center">
          <h1 className="display display-2 first-letter:uppercase">{name}</h1>
          <p className="mt-3 text-muted-foreground">Also found as {icon.tags.join(", ")}</p>
        </div>
        <div className="grid gap-3">
          <Segmented label="Icon style" value={variant} options={STYLES} onChange={(value) => setLook({ variant: value })} />
          <div className="grid grid-cols-[auto_1fr] items-center gap-5"><span className="text-[15px]">Roundness</span><RoundSlider thumb={22} /></div>
        </div>
        <div role="radiogroup" aria-label="Size in pixels" className="flex items-end justify-between border-y">
          {SIZES.map((value) => (
            <button key={value} type="button" role="radio" aria-checked={size === value} onClick={() => setSize(value)} className="flex h-[112px] min-w-11 flex-col items-center justify-end gap-3 pb-3 text-muted-foreground transition-colors hover:text-foreground aria-checked:text-foreground">
              <Glyph paths={paths} variant={variant} size={value} />
              <span className={`text-[13px] tabular-nums ${size === value ? "font-semibold" : ""}`}>{value}</span>
            </button>
          ))}
        </div>
        <IconActions icon={icon} paths={paths} variant={variant} size={size} />
      </div>
    </div>
  )
}
