"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { Dialog } from "@base-ui/react/dialog"
import type { IconPath, IconVariant } from "@larpcons/react"
import { Icon } from "@/components/glyph"
import { IconActions } from "@/components/icons/actions"
import { RoundSlider } from "@/components/round-slider"
import { Stage } from "@/components/icons/stage"
import { Swatches } from "@/components/icons/controls"
import { Segmented } from "@/components/segmented"
import { STYLES, type IconMeta } from "@/lib/icons"
import { setLook, useLook } from "@/lib/look"

export type CardProps = {
  icon: IconMeta
  paths: IconPath[]
  variant: IconVariant
  size: number
  color: string
  onColor: (color: string) => void
  onStep: (by: number) => void
  onClose: () => void
}
const round = "grid size-11 place-items-center rounded-control text-muted-foreground transition-[background-color,color,scale] hover:bg-foreground/8 hover:text-foreground active:scale-[0.94]"
const tileOf = (name: string): HTMLElement | null => document.querySelector(`[data-tile="${name}"]`)

/** Runs once its parent is on the page. The card is in a portal, so the card's own effects would come too early. */
function Opened({ run }: { run: () => (() => void) | undefined }) {
  const first = useRef(run)
  useEffect(() => first.current(), [])
  return null
}

/** The tile itself grows into this card: its square becomes the stage, and it goes back to its place when closed. */
export function IconCard({ icon, paths, variant, size, color, onColor, onStep, onClose }: CardProps) {
  const popup = useRef<HTMLDivElement>(null)
  const [leaving, setLeaving] = useState(false)
  const picked = useLook().variant
  const words = icon.name.replace(/-/g, " ")

  /** The card, moved and cut so that only its stage shows, exactly on top of the tile. */
  const onTile = (): Keyframe | undefined => {
    const card = popup.current
    const stage = card?.querySelector("[data-stage]")
    const tile = tileOf(icon.name)
    if (!card || !stage || !tile) return
    const [c, s, t] = [card, stage, tile].map((el) => el.getBoundingClientRect()) as [DOMRect, DOMRect, DOMRect]
    if (t.bottom < 64 || t.top > innerHeight) return
    const scale = t.width / s.width
    const cut = [s.top - c.top, c.right - s.right, c.bottom - s.bottom, s.left - c.left].map((n) => `${n}px`).join(" ")
    return {
      transformOrigin: "0 0",
      transform: `translate(${t.left - c.left - (s.left - c.left) * scale}px, ${t.top - c.top - (s.top - c.top) * scale}px) scale(${scale})`,
      clipPath: `inset(${cut} round ${parseFloat(getComputedStyle(tile).borderRadius) / scale}px)`,
    }
  }
  const rest = (): Keyframe => ({ transformOrigin: "0 0", transform: "none", clipPath: `inset(0px 0px 0px 0px round ${getComputedStyle(popup.current!).borderRadius})` })
  const still = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches

  const open = (): (() => void) | undefined => {
    const card = popup.current
    if (!card) return
    const from = still() ? undefined : onTile()
    const play = card.animate(from ? [from, rest()] : [{ opacity: 0 }, { opacity: 1 }], { duration: from ? 440 : 160, easing: "cubic-bezier(.22,1,.36,1)" })
    const tile = tileOf(icon.name)
    if (tile && from) tile.style.visibility = "hidden"
    return () => { play.cancel(); if (tile) tile.style.visibility = "" }
  }

  const close = async (): Promise<void> => {
    if (leaving) return
    setLeaving(true)
    const to = still() ? undefined : onTile()
    await popup.current?.animate(to ? [rest(), to] : [{ opacity: 1 }, { opacity: 0 }], { duration: to ? 300 : 140, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }).finished.catch(() => undefined)
    onClose()
  }

  return (
    <Dialog.Root open onOpenChange={(next) => { if (!next) void close() }}>
      <Dialog.Portal>
        <Dialog.Backdrop className={`fixed inset-0 z-50 bg-background/70 backdrop-blur-lg transition-opacity duration-300 data-starting-style:opacity-0 ${leaving ? "opacity-0" : ""}`} />
        <Dialog.Viewport className="fixed inset-0 z-50 grid place-items-center p-4">
          {/* Safari does not focus a button you click, so where focus goes back to is said here. */}
          <Dialog.Popup
            finalFocus={() => tileOf(icon.name)?.closest("button")}
            ref={popup}
            initialFocus={popup}
            onKeyDown={(e) => {
              const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
              if (!by || (e.target as HTMLElement).closest("[role=radiogroup],input,pre")) return
              onStep(by)
            }}
            className="max-h-full w-full max-w-[400px] overflow-y-auto overscroll-contain rounded-xl border bg-popover text-popover-foreground outline-none md:grid md:max-w-[940px] md:grid-cols-[1fr_minmax(0,400px)] md:overflow-hidden"
          >
            <Opened run={open} />
            <div data-stage className="relative md:self-stretch">
              <Stage paths={paths} variant={variant} name={icon.name} color={color} className="max-md:aspect-[1.3] max-md:[&>[data-art]]:size-[52%] max-md:[&>[data-art]]:-translate-y-2 md:h-full dark:bg-background md:[&>[data-art]]:size-[56%]">
                <div className="absolute bottom-2 left-2 flex">
                  <button type="button" onClick={() => onStep(-1)} aria-label="Previous icon" className={round}><Icon name="arrow-left" live={false} /></button>
                  <button type="button" onClick={() => onStep(1)} aria-label="Next icon" className={round}><Icon name="arrow-right" live={false} /></button>
                </div>
              </Stage>
            </div>
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4 p-5 md:max-h-[calc(100svh-2rem)] md:overflow-y-auto md:p-6">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <Dialog.Title className="display display-3 first-letter:uppercase">{words}</Dialog.Title>
                  <Dialog.Description className="mt-1 text-[15px] text-muted-foreground">{icon.tags.join(", ")}</Dialog.Description>
                </div>
                <Dialog.Close aria-label="Close" className={`-mt-1.5 -mr-2 ${round}`}><Icon name="close" live={false} /></Dialog.Close>
              </div>
              <Segmented label="Icon style" value={picked} options={STYLES} onChange={(value) => setLook({ variant: value })} className="[&>button]:px-1" />
              <div className="grid min-w-0">
                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-5 text-[15px] text-muted-foreground"><span>Roundness</span><RoundSlider thumb={20} /></div>
                <Swatches value={color} onChange={onColor} />
              </div>
              <IconActions icon={icon} paths={paths} variant={variant} size={size} color={color} />
              <Link href={`/icons/${icon.name}`} className="link inline-flex min-h-11 items-center justify-self-start text-[15px]">See every version</Link>
            </div>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
