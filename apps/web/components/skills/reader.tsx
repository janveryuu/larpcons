"use client"

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react"
import { animate, type AnimationPlaybackControls } from "motion/react"
import { Dialog } from "@base-ui/react/dialog"
import { Icon } from "@/components/glyph"
import { BOOKS, type Skill } from "@/lib/skills"
import { Cover, dress, Spine } from "./cover"
import { Contents, paginate, piecesOf, PieceView, TitlePage } from "./pages"
import css from "./book.module.css"

const STRIPS = 9
const clamp = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v))
const slotOf = (skill: Skill): HTMLElement | null => document.querySelector(`[data-book="${skill.slug}"]`)
const still = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches

/** The biggest book that fits the window, two pages wide or one. */
function fit(): { u: number; single: boolean; type: number } {
  const single = innerWidth < 860
  const tall = innerHeight - (single ? 116 : 132)
  const u = Math.max(3, Math.min(tall / 100, single ? (innerWidth - 32) / 72 : (innerWidth - 150) / 144, 7.6))
  return { u, single, type: clamp((u * 72) / 31, single ? 13.5 : 13, 16.5) }
}

export function Reader({ skill, onClosed }: { skill: Skill; onClosed: () => void }) {
  const [size, setSize] = useState(fit)
  const [open, setOpen] = useState(false)
  const [pages, setPages] = useState<number[][]>([])
  const [view, setView] = useState(0)
  const [turning, setTurning] = useState<{ to: number; forward: boolean } | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const [measure, setMeasure] = useState<HTMLDivElement | null>(null)
  const strips = useRef<(HTMLDivElement | null)[]>([])
  const casts = useRef<(HTMLDivElement | null)[]>([])
  const progress = useRef(0)
  const play = useRef<AnimationPlaybackControls>(undefined)
  const { u, single, type } = size
  const pieces = useMemo(() => piecesOf(skill), [skill])
  const [w, h] = [u * 70.6, u * 97.2]
  const pad = { x: u * 6.6, top: u * 8, bottom: u * 9 }

  // Sheets: 0 title, 1 contents, then the text. Two pages show 0 | 1 2 | 3 4, one page shows them in turn.
  const count = 2 + pages.length
  const views = single ? count : Math.floor(count / 2) + 1
  const sides = useCallback((v: number): [number | null, number | null] => (single ? [null, v] : [v ? v * 2 - 1 : null, v * 2]), [single])
  const viewOf = useCallback((page: number): number => (single ? page : Math.ceil(page / 2)), [single])

  useLayoutEffect(() => {
    const box = measure
    if (!box) return
    const run = (): void => setPages(paginate(pieces, [...box.children].map((el) => el.getBoundingClientRect().height), h - pad.top - pad.bottom))
    run()
    let here = true
    void document.fonts.ready.then(() => here && run())
    return () => { here = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measure, pieces, u, single, type])

  useEffect(() => {
    const change = (): void => setSize(fit())
    addEventListener("resize", change)
    return () => removeEventListener("resize", change)
  }, [])

  // It starts exactly where it stands on the shelf.
  const place = useCallback((): CSSProperties => {
    const slot = slotOf(skill)?.getBoundingClientRect()
    if (!slot) return { "--dx": "0px", "--dy": "60px", "--s": 0.8 } as CSSProperties
    return { "--dx": `${slot.left + slot.width / 2 - innerWidth / 2}px`, "--dy": `${slot.top + slot.height / 2 - (innerHeight / 2 - (single ? 22 : 12))}px`, "--s": slot.height / (u * 100) } as CSSProperties
  }, [skill, u, single])
  const [start, setStart] = useState<CSSProperties>(place)

  useEffect(() => {
    const slot = slotOf(skill)
    if (slot) slot.style.visibility = "hidden"
    let second = 0
    const first = requestAnimationFrame(() => { second = requestAnimationFrame(() => setOpen(true)) })
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); if (slot) slot.style.visibility = "" }
  }, [skill])

  const close = (): void => {
    setStart(place())
    setOpen(false)
    setTimeout(onClosed, still() ? 60 : 1190)
  }

  /** Bends the paper. The free edge runs ahead of the spine, as if a hand had it. */
  const bend = useCallback((t: number): void => {
    progress.current = t
    const lift = Math.sin(Math.PI * t)
    const lead = lift * 62
    const base = -180 * t + lead * 0.62
    let angle = base
    strips.current.forEach((el, i) => {
      if (!el) return
      const turn = i ? (-lead * 1.24) / (STRIPS - 1) : base
      if (i) angle += turn
      const x = i ? w / STRIPS : 0
      el.style.transform = `translateX(${x}px) rotateY(${turn}deg)`
      const tilt = Math.abs(Math.sin((angle * Math.PI) / 180))
      el.style.setProperty("--dark", String(tilt * (angle > -90 ? 0.1 : 0.2)))
    })
    if (casts.current[0]) casts.current[0].style.opacity = String(lift * clamp(t * 2) * 0.9)
    if (casts.current[1]) casts.current[1].style.opacity = String(lift * clamp((1 - t) * 2) * 0.9)
  }, [w])

  const settle = useCallback((forward: boolean, to: number, done: boolean, speed = 0): void => {
    const end = done === forward ? 1 : 0
    play.current = animate(progress.current, end, {
      type: "spring", duration: 0.85, bounce: 0, velocity: speed, restDelta: 0.002,
      onUpdate: bend,
      onComplete: () => { if (done) setView(to); setTurning(null) },
    })
  }, [bend])

  const go = useCallback((to: number): void => {
    const goal = clamp(to, 0, views - 1)
    // A second press finishes the page in the air, then turns the next.
    let now = view
    if (turning) {
      play.current?.stop()
      now = turning.to
      setView(now)
    }
    if (goal === now) return setTurning(null)
    if (still()) { setView(goal); return setTurning(null) }
    const forward = goal > now
    progress.current = forward ? 0 : 1
    setTurning({ to: goal, forward })
    requestAnimationFrame(() => settle(forward, goal, true))
  }, [turning, view, views, settle])
  useLayoutEffect(() => { if (turning) bend(progress.current) }, [turning, bend])

  // A page follows the finger, or the mouse from its outer edge.
  const grip = useRef<{ x: number; y: number; forward: boolean; to: number; held: boolean; last: number; at: number; speed: number } | null>(null)
  const down = (e: PointerEvent<HTMLDivElement>): void => {
    if (turning || !open || e.button || still()) return
    const box = e.currentTarget.getBoundingClientRect()
    const edge = Math.min(e.clientX - box.left, box.right - e.clientX) < 64
    if (e.pointerType === "mouse" && !edge) return
    if (!single && (e.target as HTMLElement).closest("button,a,pre")) return
    const forward = e.clientX > box.left + box.width / 2
    grip.current = { x: e.clientX, y: e.clientY, forward, to: view + (forward ? 1 : -1), held: false, last: e.clientX, at: e.timeStamp, speed: 0 }
  }
  const drag = (e: PointerEvent<HTMLDivElement>): void => {
    const g = grip.current
    if (!g) return
    const dx = e.clientX - g.x
    if (!g.held) {
      if (Math.abs(e.clientY - g.y) > 12 && Math.abs(e.clientY - g.y) > Math.abs(dx)) { grip.current = null; return }
      if (Math.abs(dx) < 8) return
      if (single) { g.forward = dx < 0; g.to = view + (g.forward ? 1 : -1) }
      if (g.to < 0 || g.to >= views || dx < 0 !== g.forward) { grip.current = null; return }
      g.held = true
      g.x = e.clientX
      e.currentTarget.setPointerCapture(e.pointerId)
      progress.current = g.forward ? 0 : 1
      setTurning({ to: g.to, forward: g.forward })
      return
    }
    const part = clamp(Math.abs(e.clientX - g.x) / (w * (single ? 1 : 1.7)))
    g.speed = (g.last - e.clientX) / Math.max(1, e.timeStamp - g.at)
    g.last = e.clientX
    g.at = e.timeStamp
    bend(g.forward ? part : 1 - part)
  }
  const drop = (e: PointerEvent): void => {
    const g = grip.current
    grip.current = null
    if (!g?.held) return
    // Held still before letting go is not a flick.
    const speed = e.timeStamp - g.at > 90 ? 0 : g.speed
    const along = g.forward ? speed : -speed
    const part = g.forward ? progress.current : 1 - progress.current
    settle(g.forward, g.to, along > 0.35 || (part > 0.4 && along > -0.35), speed)
  }

  const chapters = useMemo(() => {
    const list: { number: number; text: string; page: number }[] = []
    pages.forEach((page, i) => page.forEach((n) => { const p = pieces[n]!; if (p.kind === "title") list.push({ number: p.number, text: p.text, page: i + 2 }) }))
    return list
  }, [pages, pieces])

  const sheet = (page: number | null, side: "left" | "right"): ReactNode => {
    if (page === null) return <div className="absolute inset-0" style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--edge), #000 14%) 17%, transparent 19%) 0 0 / calc(var(--u) * 3.6) calc(var(--u) * 3.6) var(--edge)" }} />
    const inside = pages[page - 2]
    return (
      <div className="absolute inset-0 text-left leading-[1.52]" style={{ fontSize: type, padding: `${pad.top}px ${pad.x}px ${pad.bottom}px` }}>
        {page === 0 ? <TitlePage skill={skill} /> : page === 1 ? <Contents small={single} skill={skill} chapters={chapters} onPick={(p) => go(viewOf(p))} /> : inside ? <div className="h-full overflow-x-hidden overflow-y-auto [scrollbar-width:none]">{inside.map((n, i) => <PieceView key={n} piece={pieces[n]!} first={!i} />)}</div> : null}
        {page && (page === 1 || inside) ? <p aria-hidden className={`absolute text-[0.8em] text-black/60 tabular-nums ${side === "left" ? "left-0" : "right-0"}`} style={{ bottom: u * 3.2, paddingInline: pad.x }}>{page + 1}</p> : null}
      </div>
    )
  }

  const next = turning ? sides(turning.to) : null
  const now = sides(view)
  // What lies still under the page in the air
  const leftPage = next && !turning!.forward ? next[0] : now[0]
  const rightPage = next && turning!.forward ? next[1] : now[1]
  const front = turning && next ? (turning.forward ? now[1] : next[1]) : null
  const back = turning && next ? (turning.forward ? next[0] : now[0]) : null
  const here = turning ? turning.to : view
  const [a, b] = sides(here)
  const shown = [a, b].filter((p): p is number => p !== null && p < count)
  const label = `${shown.length > 1 ? "Pages" : "Page"} ${shown.map((p) => p + 1).join(" and ")} of ${count}`
  const share = views > 1 ? here / (views - 1) : 0
  const button = "grid size-11 place-items-center rounded-control transition-[background-color,scale,opacity] hover:bg-foreground/8 active:scale-[0.94] disabled:opacity-30"
  const strip = (i: number): ReactNode => i < STRIPS ? (
    <div ref={(el) => { strips.current[i] = el }} className={css.strip} style={{ width: w / STRIPS }}>
      <div className={css.slice}><div className="absolute inset-y-0" style={{ width: w, left: (-w / STRIPS) * i }}>{sheet(front, "right")}</div></div>
      <div className={`${css.slice} ${css.behind}`}><div className="absolute inset-y-0" style={{ width: w, left: (-w / STRIPS) * (STRIPS - 1 - i) }}>{single ? null : sheet(back, "left")}</div></div>
      {strip(i + 1)}
    </div>
  ) : null

  return (
    <Dialog.Root open onOpenChange={(next) => { if (!next) close() }}>
      <Dialog.Portal>
        {/* Safari does not focus a button you click, so where focus goes back to is said here. */}
        <Dialog.Popup
          finalFocus={() => slotOf(skill)?.closest("button")}
          ref={root}
          data-open={open ? "" : undefined}
          data-single={single ? "" : undefined}
          initialFocus={root}
          onKeyDown={(e) => {
            const to = { ArrowRight: view + 1, PageDown: view + 1, ArrowLeft: view - 1, PageUp: view - 1, Home: 0, End: views - 1 }[e.key]
            if (to === undefined) return
            e.preventDefault()
            go(turning && Math.abs(to - view) === 1 ? turning.to + (to - view) : to)
          }}
          className={`fixed inset-0 z-50 overflow-hidden outline-none select-none ${css.reader}`}
          style={{ ...dress(skill, `${u}px`), ...start }}
        >
          <div aria-hidden onClick={close} className={`absolute inset-0 bg-background ${css.wall}`} style={{ backgroundImage: "radial-gradient(90% 80% at 50% 42%, color-mix(in srgb, var(--cloth), transparent 74%), transparent)" }} />
          <Dialog.Title className="sr-only">{skill.name}</Dialog.Title>
          <Dialog.Description className="sr-only">{skill.job} Turn the pages with the arrow keys.</Dialog.Description>
          <div className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2" style={{ top: `calc(50% - ${single ? 22 : 12}px)` }}>
            <div className={css.fly}>
              <div className={css.slide} onPointerDown={down} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop} style={{ touchAction: "pan-y pinch-zoom" }}>
                <div className={css.book}>
                  <div className={`${css.back} ${css.cloth}`} />
                  <Spine skill={skill} />
                  <div className={css.top} />
                  <div className={css.ribbon} />
                  <div className={`${css.half} ${css.right}`}>
                    <div className={css.stack} style={{ translate: `${(1 - share) * u * 0.9}px 0` }} />
                    <div className={`${css.paper} ${css.onRight}`}>{sheet(rightPage, "right")}</div>
                    <div ref={(el) => { casts.current[0] = el }} className={css.cast} style={{ background: "linear-gradient(90deg, rgb(40 24 0 / 0.34), transparent 70%)" }} />
                  </div>
                  <div className={css.lid}>
                    <Cover skill={skill} />
                    <div className={`${css.face} ${css.cloth} ${css.inside}`}>
                      <div className={`${css.half} ${css.left}`}>
                        <div className={css.stack} style={{ translate: `${-share * u * 0.9}px 0` }} />
                        <div className={`${css.paper} ${css.onLeft}`}>{sheet(leftPage, "left")}</div>
                        <div ref={(el) => { casts.current[1] = el }} className={css.cast} style={{ background: "linear-gradient(270deg, rgb(40 24 0 / 0.3), transparent 70%)" }} />
                      </div>
                    </div>
                  </div>
                  {turning ? <div aria-hidden inert className={`${css.half} ${css.leaf}`}>{strip(0)}</div> : null}
                </div>
              </div>
            </div>
            {single ? null : (
              <nav aria-label="Chapters" className={css.fade}>
                {chapters.map((c, i) => {
                  const passed = viewOf(c.page) <= here
                  const current = passed && !(chapters[i + 1] && viewOf(chapters[i + 1]!.page) <= here)
                  return (
                    <button key={c.number} type="button" title={c.text} aria-label={`Chapter ${c.number}: ${c.text}`} aria-current={current ? "true" : undefined} onClick={() => go(viewOf(c.page))} className={`${css.tab} ${passed ? css.tabLeft : css.tabRight}`} style={{ top: `calc(5% + ${i} * min(48px, 11.4%))` }}>{c.number}</button>
                  )
                })}
              </nav>
            )}
          </div>

          <div className={`absolute inset-x-0 bottom-2 flex items-center justify-center gap-2 ${css.fade}`}>
            <button type="button" aria-label="Previous page" disabled={here === 0} onClick={() => go(here - 1)} className={button}><Icon name="arrow-left" live={false} /></button>
            <p className="min-w-[17ch] text-center text-[15px] text-muted-foreground tabular-nums" aria-live="polite">{label}</p>
            <button type="button" aria-label="Next page" disabled={here === views - 1} onClick={() => go(here + 1)} className={button}><Icon name="arrow-right" live={false} /></button>
          </div>
          <Dialog.Close aria-label="Close the book" className={`!absolute top-2 right-2 ${button} ${css.fade}`}><Icon name="close" size={22} live={false} /></Dialog.Close>

          <div ref={setMeasure} aria-hidden inert className="invisible absolute top-0 left-0 text-left leading-[1.52]" style={{ width: w - pad.x * 2, fontSize: type }}>
            {pieces.map((piece, i) => <div key={i}><PieceView piece={piece} first={piece.kind === "title"} /></div>)}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
export const chaptersIn = (skill: Skill): number => BOOKS[skill.slug].length - 1
