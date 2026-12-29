import type { ReactNode } from "react"
import { SITE } from "@/lib/site"

const tile = "relative min-w-0 overflow-hidden rounded-[calc(var(--rond)*0.44px)] p-[clamp(20px,2.4vw,36px)]"

/** What each font is for, shown as finished things rather than sample text. */
export function InUse({ font }: { font: "display" | "text" }): ReactNode {
  return font === "display" ? (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className={`${tile} @container flex min-h-[340px] flex-col justify-between bg-[#ff5a2b] text-[#1c0700] lg:col-span-7 lg:min-h-[520px]`}>
        <p className="display text-[21cqw] leading-[0.84]">Ship it<br />on Friday</p>
        <p className="display flex justify-between text-[clamp(17px,3.4cqw,28px)]"><span>Doors at 7</span><span>Free entry</span></p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
        <div className={`${tile} @container grid min-h-[230px] place-content-center justify-items-center bg-[#111] text-[#f4f4f2]`}>
          <p className="display text-[34cqw] leading-[0.9] font-[350]">9:41</p>
          <p className="display pt-2 text-[6cqw]">Tuesday 29 December</p>
        </div>
        <div className={`${tile} @container flex min-h-[230px] flex-col justify-between bg-[#f5c21b] text-[#221900]`}>
          <div className="display flex justify-between text-[6.4cqw] leading-none"><span>MNL to CEB</span><span>14B</span></div>
          <p className="display text-[25cqw] leading-[0.8] font-[700]">Gate 26</p>
        </div>
      </div>
      <div className={`${tile} @container grid gap-[2cqw] bg-cell lg:col-span-12`}>
        {[["0", "sharp"], ["60", ""], ["100", "round"]].map(([rond]) => <p key={rond} className="display text-center text-[17cqw] leading-[0.86]" style={{ fontVariationSettings: `"ROND" ${rond}` }}>{SITE.name.toLowerCase()}</p>)}
      </div>
    </div>
  ) : (
    <div className="grid gap-4 lg:grid-cols-12">
      <article className={`${tile} bg-cell lg:col-span-7 lg:p-12`}>
        <h3 className="display text-[clamp(30px,3.6vw,52px)]">A headline gets one breath</h3>
        <div className="mt-6 grid max-w-[60ch] gap-4 text-[17px] leading-[1.62]">
          <p>A paragraph has a different job. Nobody should notice it. The spacing has to be even, the curves have to be quiet, and a lowercase l must never pass for a capital I.</p>
          <p>{SITE.name} Text starts from Allo by Josh Puckett, which started from Inter by Rasmus Andersson. We pulled every bowl a little towards its corners in all 48 master drawings, narrowed the letters by 3%, and gave the l a tail.</p>
          <p className="text-[15px] text-muted-foreground">Small print keeps its shape too: Il1, O0, rn and m, ₱1,250.00 on 28 December 2026.</p>
        </div>
      </article>
      <div className={`${tile} @container grid content-between gap-8 bg-[#2f62ff] text-white lg:col-span-5`}>
        <p className="text-[32cqw] leading-[0.95] font-[600] tracking-[-0.03em]">Il1<br />O0</p>
        <p className="text-[clamp(17px,4.6cqw,24px)] leading-snug">Letters that look alike in other fonts stay apart here.</p>
      </div>
      <div className={`${tile} bg-[#f5c21b] text-[#221900] lg:col-span-5`}>
        <table className="w-full text-[17px] tabular-nums">
          <tbody>
            {[["Rice, 5 kg", "310.00"], ["Coffee, ground", "189.50"], ["Eggs, 12", "118.00"], ["Soap, 3 bars", "96.75"]].map(([name, price]) => <tr key={name} className="border-b border-black/20"><th scope="row" className="py-3 text-left font-normal">{name}</th><td className="text-right">{price}</td></tr>)}
            <tr className="text-[22px] font-bold"><th scope="row" className="pt-5 text-left font-bold">Total</th><td className="pt-5 text-right">₱714.25</td></tr>
          </tbody>
        </table>
      </div>
      <div className={`${tile} grid content-center bg-[#111] text-[#f4f4f2] lg:col-span-7`}>
        {[["Email me about replies", "You get one a day at most", true], ["Show my name", "Only to people in your team", true], ["Play sounds", "Off while your phone is silent", false]].map(([name, note, on]) => (
          <div key={String(name)} className="flex items-center justify-between gap-6 border-b border-white/16 py-4 last:border-0">
            <div><p className="text-[18px] font-medium">{name}</p><p className="text-[15px] text-white/64">{note}</p></div>
            <span aria-hidden className={`flex h-7 w-12 shrink-0 rounded-[calc(var(--rond)*0.14px)] p-1 ${on ? "justify-end bg-[#1dab6e]" : "bg-white/22"}`}><span className="size-5 rounded-[calc(var(--rond)*0.1px)] bg-white" /></span>
          </div>
        ))}
      </div>
    </div>
  )
}
