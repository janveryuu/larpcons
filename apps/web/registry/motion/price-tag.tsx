"use client"

import { useEffect, useId, useRef, useState } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"

export type Billing = "monthly" | "yearly"

type PriceTagProps = {
  name: string
  /** Price for one month, paid each month */
  monthly: number
  /** Price for one month, paid once a year */
  yearly: number
  currency?: string
  features: string[]
  billing?: Billing
  defaultBilling?: Billing
  onBillingChange?: (billing: Billing) => void
  onChoose?: (billing: Billing) => void
  action?: string
  className?: string
}

const [W, H] = [228, 268]
const SHAPE = "M46 0H182L228 44V256a12 12 0 0 1-12 12H12A12 12 0 0 1 0 256V44z"

function Side({ back = false, name, price, currency, note, features, off }: { back?: boolean; name: string; price: number; currency: string; note: string; features: string[]; off?: number }) {
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: Number.isInteger(price) ? 0 : 2 }).format(price)
  const ink = back ? "#f8efd8" : "#2a1a0a"
  return (
    <span className="absolute inset-0 block backface-hidden" style={{ transform: back ? "rotateY(180deg)" : undefined, color: ink }}>
      <span className="absolute inset-0" style={{ clipPath: `path("${SHAPE}")`, background: back ? "radial-gradient(130% 100% at 20% 0%, #2c8a63, #0f5a3d 60%, #0a4530)" : "radial-gradient(130% 100% at 20% 0%, #e6c190, #cfa36a 60%, #bf9158)" }}>
        {/* Flecks in the card, and the light along its cut edge */}
        <svg className="absolute inset-0 size-full" viewBox={`0 0 ${W} ${H}`} fill="none">
          {Array.from({ length: 70 }, (_, i) => <path key={i} d={`M${(i * 67) % 226} ${(i * 43) % 266}l${((i * 13) % 7) - 3} ${((i * 5) % 5) - 1}`} stroke={i % 3 ? "#0000" : back ? "#fff" : "#6e4416"} strokeOpacity=".34" strokeWidth=".9" />)}
          <path d={SHAPE} stroke={back ? "#c9f0d8" : "#fff0d2"} strokeOpacity=".6" strokeWidth="2.400" /><path d="M0 254V256a12 12 0 0 0 12 12H216a12 12 0 0 0 12-12V254" stroke="#000" strokeOpacity=".3" strokeWidth="3" />
          <path d="M50 9H178L219 48V252a8 8 0 0 1-8 8H17a8 8 0 0 1-8-8V48z" stroke={ink} strokeOpacity=".5" strokeWidth="1.200" strokeDasharray="5 4" />
        </svg>
      </span>
      {/* The brass eyelet */}
      <span className="absolute top-[13px] left-1/2 size-[25px] -translate-x-1/2 rounded-full bg-[conic-gradient(from_210deg,#7a4d0d,#ffe7a3,#c98d2b,#fff4cf,#8a5a12,#e0ab45,#7a4d0d)] shadow-[0_1px_2px_#0007]"><span className="absolute inset-[6px] rounded-full bg-[#0c0805] shadow-[inset_0_2px_2px_#000]" /></span>
      <span className="absolute inset-x-6 top-[56px] block text-left" style={{ textShadow: back ? "0 -1px 0 #0005" : "0 1px 0 #fff6" }}>
        <span className="block text-[17px] leading-6 font-semibold">{name}</span>
        <span className="mt-0.5 flex items-end gap-1.5"><span className="text-[50px] leading-[1] font-bold tracking-[-0.05em] tabular-nums">{money}</span><span className="pb-1.5 text-[14px] leading-4">a month</span></span>
        <span className="mt-1 block text-[14px] leading-5">{note}</span>
        <span className="mt-3 block border-t border-current/30 pt-3">{features.slice(0, 3).map((f) => <span key={f} className="flex items-center gap-2 text-[14px] leading-6"><svg viewBox="0 0 12 12" className="size-3 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m1.800 6.500 2.700 2.700 5.700-6.200" /></svg>{f}</span>)}</span>
      </span>
      {off ? (
        <span className="absolute top-9 -right-4 grid size-[70px] rotate-12 place-items-center rounded-full bg-[radial-gradient(circle_at_32%_24%,#ff9a72,#f2401b_46%,#c42a0b)] text-center text-[#fff7ec] shadow-[0_5px_9px_-2px_#0009,inset_0_1px_1px_#fff9]" style={{ textShadow: "none" }}>
          <span className="absolute inset-[4px] rounded-full border border-dashed border-white/60" />
          <span className="text-[13px] leading-[15px] font-semibold">Save<span className="block text-[20px] leading-5 font-bold tracking-[-0.03em]">{off}%</span></span>
        </span>
      ) : null}
    </span>
  )
}

/** A card tag on a string. It turns over between monthly and yearly, and swings because it has weight. */
export function PriceTag({ name, monthly, yearly, currency = "USD", features, billing: given, defaultBilling = "monthly", onBillingChange, onChoose, action = "Choose", className = "" }: PriceTagProps) {
  const uid = useId()
  const still = Boolean(useReducedMotion())
  const [own, setOwn] = useState(defaultBilling)
  const billing = given ?? own
  const year = billing === "yearly"
  const swing = useMotionValue(0)
  const face = useMotionValue(year ? 180 : 0)
  const wind = useTransform(face, (f) => f % 360)
  // Light slides over the card as it swings and turns.
  const sheen = useTransform([swing, face], ([s, f]: number[]) => `linear-gradient(105deg, #fff0 ${20 + s! * 3 + f! / 4}%, #ffffff3d ${36 + s! * 3 + f! / 4}%, #fff0 ${52 + s! * 3 + f! / 4}%)`)
  const before = useRef(year)
  useEffect(() => {
    const turn = animate(face, year ? 180 : 0, still ? { duration: 0 } : { type: "spring", stiffness: 46, damping: 8.5 })
    let sway: { stop: () => void } | undefined
    if (!still && before.current !== year) sway = animate(swing, 0, { type: "spring", stiffness: 34, damping: 2.6, velocity: year ? 58 : -58 })
    before.current = year
    return () => { turn.stop(); sway?.stop() }
  }, [year, face, swing, still])
  const pick = (next: Billing): void => { setOwn(next); onBillingChange?.(next) }
  const off = Math.round((1 - yearly / monthly) * 100)
  const yearlyTotal = new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(yearly * 12)
  return (
    <section aria-label={`${name} plan`} className={`w-[300px] select-none ${className}`}>
      <div className="relative" style={{ height: H + 62 }}>
        <motion.div
          onPan={(_, info) => { if (!still) swing.set(Math.max(-24, Math.min(24, -info.offset.x / 5))) }}
          onPanEnd={(_, info) => { if (!still) animate(swing, 0, { type: "spring", stiffness: 34, damping: 2.6, velocity: -info.velocity.x / 6 }) }}
          style={{ rotate: swing, transformOrigin: "50% 6px", touchAction: "pan-y" }}
          className="absolute inset-x-0 top-0 h-[318px] cursor-grab active:cursor-grabbing"
        >
          {/* Cotton string, down to the eyelet */}
          <svg aria-hidden viewBox="0 0 300 80" className="absolute top-0 left-0 h-20 w-[300px] overflow-visible" fill="none" strokeLinecap="round">
            <path d="M150 6C143 30 146 58 149 74M150 6C158 30 154 58 151 74" stroke="#8d2416" strokeWidth="3.600" /><path d="M150 6C143 30 146 58 149 74M150 6C158 30 154 58 151 74" stroke="#f0644a" strokeWidth="2.200" strokeDasharray="2.500 2.500" />
          </svg>
          {/* The shadow sits one level up. On the turning card itself it would flatten the two sides into one. */}
          <div aria-hidden className="absolute [filter:drop-shadow(0_22px_18px_#0007)]" style={{ width: W, height: H, left: (300 - W) / 2, top: 50 }}>
          <motion.div style={{ rotateY: wind, transformPerspective: 1100 }} className="absolute inset-0 [transform-style:preserve-3d]">
            <Side name={name} price={monthly} currency={currency} note="Stop any time" features={features} />
            <Side back name={name} price={yearly} currency={currency} note={`${yearlyTotal}, once a year`} features={features} off={off} />
            <motion.span className="absolute inset-0 backface-hidden" style={{ background: sheen, clipPath: `path("${SHAPE}")` }} />
          </motion.div>
          </div>
        </motion.div>
        {/* The hook it hangs from */}
        <svg aria-hidden viewBox="0 0 40 26" className="absolute -top-3 left-1/2 h-[26px] w-10 -translate-x-1/2"><defs><radialGradient id={`${uid}tag-pin`} cx=".36" cy=".3" r=".8"><stop stopColor="#fff" /><stop offset=".4" stopColor="#c9ced6" /><stop offset="1" stopColor="#50555e" /></radialGradient></defs><ellipse cx="21" cy="20" rx="10" ry="3" fill="#0005" /><circle cx="20" cy="14" r="8" fill={`url(#${uid}tag-pin)`} /></svg>
      </div>
      <p className="sr-only" aria-live="polite">{year ? `${yearly} ${currency} a month, paid yearly. Save ${off}%` : `${monthly} ${currency} a month`}. {features.join(". ")}</p>
      <div className="mt-6 flex gap-2">
        <div role="radiogroup" aria-label="Billing" className="relative grid flex-1 grid-cols-2 rounded-[calc(var(--radius)*1.200)] bg-foreground/8 p-1">
          <motion.span aria-hidden initial={false} animate={{ x: year ? "100%" : "0%" }} transition={still ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }} className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-[calc(var(--radius)*0.950)] bg-background shadow-[0_1px_3px_#0004,inset_0_0_0_1px_#80808026]" />
          {(["monthly", "yearly"] as const).map((b) => (
            <button key={b} type="button" role="radio" aria-checked={billing === b} tabIndex={billing === b ? 0 : -1} onClick={() => pick(b)}
              onKeyDown={(e) => { if (!/^Arrow/.test(e.key)) return; e.preventDefault(); const next = year ? "monthly" : "yearly"; pick(next); (e.currentTarget.parentElement!.querySelectorAll("button")[next === "yearly" ? 1 : 0] as HTMLElement).focus() }}
              className="relative min-h-10 rounded-[calc(var(--radius)*0.950)] text-[15px] font-medium outline-offset-1 before:absolute before:-inset-1">{b === "monthly" ? "Monthly" : "Yearly"}</button>
          ))}
        </div>
        <button type="button" onClick={() => onChoose?.(billing)} className="min-h-12 rounded-[calc(var(--radius)*1.200)] bg-foreground px-5 text-[15px] font-semibold text-background outline-offset-3 transition-[scale] duration-150 ease-out active:scale-[0.97]">{action}</button>
      </div>
    </section>
  )
}
