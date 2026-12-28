import type { ReactNode } from "react"

export function PageHead({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="wrap grid gap-8 pt-[clamp(40px,5vw,80px)] pb-[clamp(36px,4.4vw,68px)] lg:grid-cols-[1fr_auto] lg:items-end mid:justify-items-center mid:text-center mid:lg:grid-cols-1">
      <div>
        <h1 className="display display-1 -ml-[0.035em] max-w-[14ch] mid:mx-auto">{title}</h1>
        <p className="lead mt-[clamp(24px,2.6vw,40px)] max-w-[56ch] mid:mx-auto">{children}</p>
      </div>
      {action}
    </div>
  )
}
