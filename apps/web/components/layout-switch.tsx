"use client"

import { Segmented } from "@/components/segmented"
import { setLook, useLook, type Align } from "@/lib/look"

const OPTIONS: { value: Align; label: string }[] = [{ value: "center", label: "Centred" }, { value: "left", label: "Left" }]

/** For comparing the two layouts while deciding. Only shows with `pnpm dev`, never on the published site. */
export function LayoutSwitch() {
  const { align } = useLook()
  const change = (value: Align): void => {
    if (!document.startViewTransition) return setLook({ align: value })
    document.startViewTransition(() => setLook({ align: value }))
  }
  return (
    <div className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 rounded-control border bg-background shadow-[0_8px_30px_rgb(0_0_0/0.14)]">
      <Segmented label="Page layout" value={align} options={OPTIONS} onChange={change} />
    </div>
  )
}
