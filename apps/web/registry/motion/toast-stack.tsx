"use client"

import type { ReactNode, RefObject } from "react"
import { Toast } from "@base-ui/react/toast"

type Extra = { icon?: ReactNode; color?: string }
export type ToastOptions = {
  title: string
  description?: string
  /** Milliseconds. 0 keeps it until it is dismissed */
  timeout?: number
  icon?: ReactNode
  /** Background of the icon. Any CSS background */
  color?: string
  /** Something to do about it, such as Undo */
  action?: { label: string; onClick: () => void }
}

const manager = Toast.createToastManager<Extra>()

/** Call from anywhere: toast({ title: "Saved" }) */
export const toast = ({ icon, color, action, ...rest }: ToastOptions): string => {
  const id: string = manager.add({ ...rest, data: { icon, color }, actionProps: action ? { children: action.label, onClick: () => { action.onClick(); manager.close(id) } } : undefined })
  return id
}

function List() {
  const { toasts } = Toast.useToastManager<Extra>()
  return toasts.map((item) => (
    <Toast.Root
      key={item.id}
      toast={item}
      swipeDirection={["down", "right"]}
      className={`absolute right-0 bottom-0 z-[calc(100-var(--toast-index))] w-full origin-bottom rounded-[calc(var(--radius)*1.700)] bg-[#fbfaf7]/82 text-[#17181b] shadow-[inset_0_1px_0.5px_#fff,inset_0_0_0_1px_#ffffff80,0_0_0_1px_#0000001a,0_16px_28px_-14px_#000a] backdrop-blur-2xl backdrop-saturate-150 select-none dark:bg-[#2a2c31]/78 dark:text-white dark:shadow-[inset_0_1px_0.5px_#ffffff66,inset_0_0_0_1px_#ffffff1f,0_0_0_1px_#0006,0_16px_28px_-14px_#000]
        [--back:calc(1-var(--toast-index)*0.07)] [--lift:calc(var(--toast-offset-y)*-1-var(--toast-index)*8px)] [--h:var(--toast-frontmost-height,var(--toast-height))]
        h-(--h) data-expanded:h-(--toast-height)
        [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-var(--toast-index)*10px-(1-var(--back))*var(--h)))_scale(var(--back))]
        data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--lift)+var(--toast-swipe-movement-y)))]
        [transition:transform_560ms_linear(0,.36_9%,.82_20%,1.03_31%,1.06_38%,1.02_52%,.995_66%,1),opacity_260ms,height_200ms]
        after:absolute after:top-full after:left-0 after:h-[12px] after:w-full after:content-['']
        data-limited:opacity-0 data-starting-style:opacity-0 data-starting-style:[transform:translateY(115%)_scale(.94)]
        data-ending-style:opacity-0 data-ending-style:[transform:translateY(60%)_scale(.96)]
        data-ending-style:data-[swipe-direction=right]:[transform:translateX(120%)] data-ending-style:data-[swipe-direction=down]:[transform:translateY(120%)]
        motion-reduce:transition-opacity`}
    >
      <Toast.Content className="flex h-full items-center gap-3 overflow-hidden py-2.5 pr-1.5 pl-3 transition-opacity duration-200 data-behind:opacity-0 data-expanded:opacity-100">
        {item.data?.icon ? <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-[27%] text-white shadow-[inset_0_1px_0.5px_#ffffffa8,inset_0_-1px_1px_#0004,0_3px_6px_-2px_#0008]" style={{ background: item.data.color ?? "linear-gradient(180deg,#7a808c,#3f434b)" }}>{item.data.icon}</span> : null}
        <div className="min-w-0 flex-1">
          <Toast.Title className="truncate text-[15px] leading-5 font-semibold" />
          <Toast.Description className="truncate text-[14px] leading-5 opacity-80" />
        </div>
        <Toast.Action className="min-h-11 shrink-0 rounded-[calc(var(--radius)*1.100)] px-3 text-[15px] font-semibold text-[#0a58c9] transition-[background-color,scale] duration-150 hover:bg-black/6 active:scale-95 dark:text-[#8cc2ff] dark:hover:bg-white/10" />
        <Toast.Close aria-label={`Dismiss: ${item.title as string}`} className="grid size-11 shrink-0 place-items-center rounded-[calc(var(--radius)*1.100)] opacity-70 transition-[background-color,opacity] duration-150 hover:bg-black/6 hover:opacity-100 dark:hover:bg-white/10"><svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" aria-hidden><path d="m2 2 8 8m0-8-8 8" /></svg></Toast.Close>
      </Toast.Content>
    </Toast.Root>
  ))
}

/** Put once near the root of the app. Hover or focus spreads the stack. */
export function ToastStack({ children, limit = 3, container }: { children?: ReactNode; limit?: number; /** Shows them inside this element instead of the corner of the window */ container?: RefObject<HTMLElement | null> }) {
  return (
    <Toast.Provider toastManager={manager} limit={limit}>
      {children}
      <Toast.Portal container={container}>
        <Toast.Viewport className={container ? "absolute inset-x-3 bottom-3 z-10" : "fixed right-4 bottom-4 z-100 w-[min(372px,calc(100vw-2rem))]"}>
          <List />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}
