"use client"

import type { ReactElement, ReactNode } from "react"
import { Drawer } from "@base-ui/react/drawer"

/** Follows the finger, keeps its speed when released, and closes on a flick or past halfway. */
export function Sheet({ trigger, title, description, children, open, onOpenChange }: { trigger?: ReactElement<Record<string, unknown>>; title: string; description?: string; children: ReactNode; open?: boolean; onOpenChange?: (open: boolean) => void }) {
  return (
    <Drawer.Root swipeDirection="down" open={open} onOpenChange={(next) => onOpenChange?.(next)}>
      {trigger ? <Drawer.Trigger render={trigger} /> : null}
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-50 bg-black/45 opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-[420ms] ease-[cubic-bezier(.32,.72,0,1)] data-swiping:duration-0 data-starting-style:opacity-0 data-ending-style:opacity-0" />
        <Drawer.Viewport className="fixed inset-0 z-50 flex items-end justify-center">
          <Drawer.Popup className="-mb-12 max-h-[calc(88dvh+3rem)] w-full max-w-[560px] overflow-y-auto overscroll-contain rounded-t-[calc(var(--radius)*1.6)] border-t border-border bg-popover px-5 pb-[calc(3rem+1.5rem+env(safe-area-inset-bottom))] text-popover-foreground outline-none [transform:translateY(var(--drawer-swipe-movement-y,0px))] transition-transform duration-[420ms] ease-[cubic-bezier(.32,.72,0,1)] data-swiping:duration-0 data-swiping:select-none data-starting-style:[transform:translateY(100%)] data-ending-style:[transform:translateY(100%)] data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*380ms)] motion-reduce:duration-0 sm:border-x">
            <div aria-hidden className="sticky top-0 z-1 flex h-7 items-center justify-center bg-popover">
              <span className="h-1 w-10 rounded-full bg-foreground/25" />
            </div>
            <Drawer.Content>
              <div className="flex items-start justify-between gap-4 pb-4">
                <div>
                  <Drawer.Title className="text-lg font-semibold">{title}</Drawer.Title>
                  {description ? <Drawer.Description className="text-[15px] text-muted-foreground">{description}</Drawer.Description> : null}
                </div>
                <Drawer.Close className="-mr-2 min-h-11 shrink-0 rounded-md px-3 text-[15px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">Close</Drawer.Close>
              </div>
              {children}
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
