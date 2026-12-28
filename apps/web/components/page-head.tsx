import type { ReactNode } from "react"

export function PageHead({ title, children, action, short = false }: { title: string; children: ReactNode; action?: ReactNode; short?: boolean }) {
  return (
    <div className={`wrap grid gap-8 pt-[clamp(40px,5vw,80px)] ${short ? "pb-[clamp(24px,2.4vw,36px)]" : "pb-[clamp(36px,4.4vw,68px)]"} lg:items-end justify-items-center text-center`}>
      <div>
        <h1 className={`display mx-auto ${short ? "display-2" : "display-1 max-w-[14ch]"}`}>{title}</h1>
        <p className={`lead ${short ? "mt-5" : "mt-[clamp(24px,2.6vw,40px)]"} max-w-[56ch] mx-auto`}>{children}</p>
      </div>
      {action}
    </div>
  )
}
