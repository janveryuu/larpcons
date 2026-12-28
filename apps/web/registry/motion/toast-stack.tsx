"use client"

import type { ReactNode } from "react"
import { Toast } from "@base-ui/react/toast"

const manager = Toast.createToastManager()

/** Call from anywhere: toast({ title: "Saved" }) */
export const toast = (options: { title: string; description?: string; timeout?: number }): string => manager.add(options)

function List() {
  const { toasts } = Toast.useToastManager()
  return toasts.map((item) => (
    <Toast.Root
      key={item.id}
      toast={item}
      swipeDirection={["down", "right"]}
      className={`absolute right-0 bottom-0 z-[calc(100-var(--toast-index))] w-full origin-bottom rounded-lg border border-border bg-popover text-popover-foreground shadow-[0_8px_30px_-8px_rgb(0_0_0/0.22)] select-none
        [--back:calc(1-var(--toast-index)*0.06)] [--lift:calc(var(--toast-offset-y)*-1-var(--toast-index)*10px)] [--h:var(--toast-frontmost-height,var(--toast-height))]
        h-(--h) data-expanded:h-(--toast-height)
        [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-var(--toast-index)*11px-(1-var(--back))*var(--h)))_scale(var(--back))]
        data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--lift)+var(--toast-swipe-movement-y)))]
        [transition:transform_450ms_cubic-bezier(.22,1,.36,1),opacity_300ms,height_200ms]
        after:absolute after:top-full after:left-0 after:h-[12px] after:w-full after:content-['']
        data-limited:opacity-0 data-starting-style:opacity-0 data-starting-style:[transform:translateY(120%)]
        data-ending-style:opacity-0 data-ending-style:[transform:translateY(60%)]
        data-ending-style:data-[swipe-direction=right]:[transform:translateX(120%)] data-ending-style:data-[swipe-direction=down]:[transform:translateY(120%)]
        motion-reduce:transition-opacity`}
    >
      <Toast.Content className="flex h-full items-center gap-3 overflow-hidden py-3 pr-2 pl-4 transition-opacity duration-200 data-behind:opacity-0 data-expanded:opacity-100">
        <div className="min-w-0 flex-1">
          <Toast.Title className="text-[15px] leading-snug font-medium" />
          <Toast.Description className="text-sm leading-snug text-muted-foreground" />
        </div>
        <Toast.Close className="min-h-11 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">Dismiss</Toast.Close>
      </Toast.Content>
    </Toast.Root>
  ))
}

/** Put once near the root of the app. Hover or focus spreads the stack. */
export function ToastStack({ children, limit = 3 }: { children?: ReactNode; limit?: number }) {
  return (
    <Toast.Provider toastManager={manager} limit={limit}>
      {children}
      <Toast.Portal>
        <Toast.Viewport className="fixed right-4 bottom-4 z-100 w-[min(360px,calc(100vw-2rem))]">
          <List />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}
