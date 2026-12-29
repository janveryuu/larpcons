"use client"

import dynamic from "next/dynamic"
import Link from "next/link"
import { useEffect, useState, type CSSProperties } from "react"
import { SKILLS, type Skill } from "@/lib/skills"
import { Cover, dress, Spine } from "./cover"
import css from "./book.module.css"

const load = () => import("./reader").then((m) => m.Reader)
const Reader = dynamic(load, { ssr: false })

function Standing({ skill }: { skill: Skill }) {
  return (
    <>
      <span aria-hidden className="absolute -bottom-[3%] left-[-10%] h-[9%] w-[112%] rounded-[50%] bg-black/45 blur-[10px]" />
      <span aria-hidden data-book={skill.slug} className={`absolute inset-0 block [transform-style:preserve-3d] ${css.standing}`}>
        <span className={`${css.book} ${css.shut} block`} style={{ left: 0 }}>
          <span className={`${css.back} ${css.cloth}`} />
          <Spine skill={skill} />
          <span className={css.top} />
          <span className={css.ribbon} />
          <span className={`${css.half} ${css.right}`} style={{ background: "#fcf9f1" }} />
          <span className={css.lid}><Cover skill={skill} /><span className={`${css.face} ${css.inside}`} style={{ background: skill.edge }} /></span>
        </span>
      </span>
    </>
  )
}

/** Three books on a shelf. The one you pick comes off it, turns to you and opens. `linked` books open on the skills page. */
export function Shelf({ linked = false }: { linked?: boolean }) {
  const [picked, setPicked] = useState<Skill | null>(null)

  useEffect(() => {
    if (linked) return
    const read = (): void => {
      const skill = SKILLS.find((s) => s.slug === location.hash.slice(1))
      if (skill) setPicked(skill)
    }
    read()
    addEventListener("hashchange", read)
    return () => removeEventListener("hashchange", read)
  }, [linked])

  const show = (skill: Skill | null): void => {
    setPicked(skill)
    history.replaceState(history.state, "", skill ? `#${skill.slug}` : location.pathname)
  }

  return (
    <div className="relative [--u:min(0.268vw,4.1px)] max-sm:[--u:min(0.37vw,4.1px)]">
      <ul className="relative z-1 grid grid-cols-3">
        {SKILLS.map((skill) => {
          const own = {
            "aria-label": `Open the ${skill.name} book`, className: `relative block rounded-md outline-offset-8 ${css.spot}`,
            style: { ...dress(skill, ""), "--u": undefined, width: "calc(var(--u) * 72)", height: "calc(var(--u) * 100)" } as CSSProperties,
          }
          return (
            <li key={skill.slug} className="grid justify-items-center">
              {linked ? <Link href={`/skills#${skill.slug}`} {...own}><Standing skill={skill} /></Link>
                : <button type="button" onClick={() => show(skill)} onPointerEnter={() => void load()} onFocus={() => void load()} {...own}><Standing skill={skill} /></button>}
            </li>
          )
        })}
      </ul>
      <div aria-hidden className="-mt-[calc(var(--u)*4)] h-[calc(var(--u)*7)] rounded-t-[calc(var(--rond)*0.06px)] bg-gradient-to-b from-foreground/6 to-foreground/14" />
      <div aria-hidden className="h-[calc(var(--u)*4)] rounded-b-[calc(var(--rond)*0.1px)] bg-gradient-to-b from-foreground/30 to-foreground/22 shadow-[0_18px_24px_-14px_rgb(0_0_0/0.5)]" />
      {picked ? <Reader key={picked.slug} skill={picked} onClosed={() => show(null)} /> : null}
    </div>
  )
}
