"use client"

import { memo, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react"
import { animate, motion, useMotionValue, useTransform } from "motion/react"
import Link from "next/link"
import { Icon, type UiName } from "@/components/glyph"
import { COLLECTIONS, type Collection } from "@/lib/collections"
import { COMPONENTS } from "@/lib/components"
import { setLook, useShownRound } from "@/lib/look"
import { bootSound, keySound, setSound, slotSound } from "@/lib/sound"
import { useStill } from "@/lib/use-still"
import css from "./machine.module.css"

const u = (n: number): string => `calc(${n} * var(--u))`
const vars = (c: Collection, i: number): CSSProperties => ({ "--c": c.color, "--ink": c.ink, "--i": i }) as CSSProperties
const count = (c: Collection): number => COMPONENTS.filter((item) => item.group === c.name).length
const smooth = (t: number): number => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k) }

const HEIGHTS = [94, 87, 98, 91, 96, 90, 99, 88]
const SHELF = 374
const CONSOLE_TOP = 80
const LAYERS = 11
const NAME = COLLECTIONS.map((c) => c.letter).join("")

/** Home on the shelf at 0, in the slot at 1. One number drives the whole path, so it can turn round at any point. */
function Cartridge({ c, i, loaded, onPick, onArrive }: { c: Collection; i: number; loaded: boolean; onPick: () => void; onArrive: () => void }) {
  const still = useStill()
  const t = useMotionValue(0)
  const height = HEIGHTS[i]!
  const home = i < 4 ? 4 + i * 70 : 680 + (i - 4) * 70
  const top = SHELF - height
  const transform = useTransform(t, (v) => {
    const across = smooth((v - 0.16) / 0.56)
    const up = CONSOLE_TOP - height - 9 - top
    const drop = Math.max(0, (v - 0.76) / 0.24) ** 2
    return `translate3d(${u((447 - home) * across)}, ${u(up * smooth(v / 0.4) + drop * 53)}, 0) rotate(${Math.sin(Math.PI * across) * (i < 4 ? -11 : 11)}deg)`
  })
  const arrive = useRef(onArrive)
  useEffect(() => { arrive.current = onArrive })
  useEffect(() => {
    if (!loaded && t.get() === 0) return
    const run = animate(t, loaded ? 1 : 0, still ? { duration: 0 } : { duration: loaded ? 0.72 : 0.5, delay: loaded ? 0.14 : 0, ease: loaded ? [0.3, 0.2, 0.5, 1] : [0.4, 0, 0.3, 1] })
    let turned = false
    if (loaded) void run.then(() => { if (!turned) arrive.current() })
    return () => { turned = true; run.stop() }
  }, [loaded, still, t])
  return (
    <motion.div onClick={onPick} className={css.cart} style={{ left: u(home), top: u(top), height: u(height), transform, cursor: "pointer", ...vars(c, i) }}>
      <span className={css.shell}><span className={css.label}><Icon name={c.icon as UiName} live={false} />{c.name}</span></span>
    </motion.div>
  )
}

const SHOWS: Record<Collection["name"], () => ReactNode> = {
  Lists: () => [0, 1, 2].map((i) => <b key={i} style={{ "--i": i } as CSSProperties} />),
  Actions: () => <><b /><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 2.500 20.500 10l-7 2.600L10.500 20z" /></svg></>,
  Reveals: () => <><Icon name="gift" live={false} />{Array.from({ length: 8 }, (_, i) => <b key={i} style={{ "--i": i } as CSSProperties} />)}</>,
  Pickers: () => [["2", "5", "8", "2"], ["4", "0", "7", "4"], ["9", "6", "3", "9"]].map((digits, i) => <span key={i}><em style={{ "--i": i } as CSSProperties}>{digits.join("\n")}</em></span>),
  Cards: () => [0, 1, 2, 3, 4].map((i) => <b key={i} style={{ "--i": i } as CSSProperties} />),
  Overlays: () => <><b /><b /></>,
  Navigation: () => [0, 1, 2, 3, 4].map((i) => <b key={i} />),
  Status: () => (
    <svg viewBox="0 0 48 48" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="24" cy="24" r="20" stroke="currentColor" opacity="0.14" />
      <circle cx="24" cy="24" r="20" pathLength="1" strokeDasharray="1" transform="rotate(-90 24 24)" />
      <path d="M15.500 24.500l6 6 11-12.500" stroke="currentColor" pathLength="1" strokeDasharray="1" />
    </svg>
  ),
}

const LAYER_LIST = Array.from({ length: LAYERS }, (_, k) => {
  const t = k / (LAYERS - 1)
  return {
    transform: `translateZ(${u(Math.round(t * 290) / 10)}) translateY(${u(Math.round(t * -40) / 10)}) scale(${(1 - 0.17 * t ** 1.15).toFixed(4)})`,
    background: `linear-gradient(color-mix(in srgb, var(--c) ${Math.round(58 + 14 * t)}%, #000), color-mix(in srgb, var(--c) ${Math.round(44 + 20 * t)}%, #000))`,
  }
})
/** A keycap is a stack of slices, each a little smaller, so its sides stay round at every roundness. */
const Key = memo(function Key({ c, i, loaded, down, deep, onPress }: { c: Collection; i: number; loaded: boolean; down: boolean; deep: boolean; onPress: (c: Collection) => void }) {
  return (
    <button
      type="button"
      aria-pressed={loaded}
      aria-label={`${c.name}, ${count(c)} components`}
      data-down={down ? "" : undefined}
      onClick={() => onPress(c)}
      className={css.key}
      style={{ left: u(3 + i * 82), "--glow": c.name === "Navigation" ? "#aeb6ff" : c.color, ...vars(c, i) } as CSSProperties}
    >
      <span aria-hidden className={css.glow} />
      <span aria-hidden className={css.cap}>
        {(deep ? LAYER_LIST : LAYER_LIST.slice(0, 1)).map((style, k) => <i key={k} style={style} />)}
        <span className={css.top} style={{ transform: `translateZ(${u(29.6)}) translateY(${u(-4)}) scale(0.83)` }}>{c.letter}</span>
      </span>
    </button>
  )
})

type MachineProps = {
  /** The collection in the slot */
  loaded: Collection | null
  onLoad: (c: Collection) => void
  screen: RefObject<HTMLDivElement | null>
  /** Listens to the physical keyboard and plays the screen only while this is true */
  awake: boolean
}

/** A console and its keyboard. Eight keys spell the name, and each one loads the cartridge of a collection. */
export function Machine({ loaded, onLoad, screen, awake }: MachineProps) {
  const still = useStill()
  const round = useShownRound()
  const [shown, setShown] = useState<Collection | null>(null)
  const [down, setDown] = useState<string | null>(null)
  const [paused, setPaused] = useState(false)
  const [sound, turnSound] = useState(false)
  const [party, setParty] = useState(0)
  const [deep, setDeep] = useState(false)
  // The slices of the keys come after the first paint, so the words show sooner on a slow phone.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setTimeout(() => setDeep(true)))
    return () => cancelAnimationFrame(frame)
  }, [])
  const typed = useRef("")
  const console_ = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const press = useCallback((c: Collection): void => {
    keySound()
    setDown(c.letter)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setDown(null), 130)
    typed.current = (typed.current + c.letter).slice(-NAME.length)
    if (typed.current === NAME) {
      typed.current = ""
      setParty((n) => n + 1)
    }
    onLoad(c)
  }, [onLoad])

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (!party) return
    const end = setTimeout(() => setParty(0), still ? 1500 : 2600)
    return () => clearTimeout(end)
  }, [party, still])

  useEffect(() => {
    if (!awake) return
    const type = (e: KeyboardEvent): void => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      if (e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) return
      const c = COLLECTIONS.find((item) => item.letter === e.key.toUpperCase())
      if (c) press(c)
    }
    window.addEventListener("keydown", type)
    return () => window.removeEventListener("keydown", type)
  }, [awake, press])

  const arrive = (c: Collection, i: number): void => {
    setShown(c)
    slotSound()
    bootSound(i)
    if (!still) console_.current?.animate([{ translate: "0 0" }, { translate: "0 1.4%" }, { translate: "0 -0.3%" }, { translate: "0 0" }], { duration: 240 })
  }
  const ready = shown && shown === loaded && !party ? shown : null

  return (
    <div className={`${css.scene} ${party ? css.party : ""}`}>
      <div aria-hidden>
        {COLLECTIONS.map((c, i) => <Cartridge key={c.letter} c={c} i={i} loaded={loaded === c} onPick={() => press(c)} onArrive={() => arrive(c, i)} />)}
      </div>

      <div ref={console_} className={css.console}>
        <span aria-hidden className={css.slot} />
        <div className={css.bezel}>
          <div ref={screen} className={css.screen} data-paused={paused || !awake ? "" : undefined}>
            {ready ? (
              <Link key={ready.name} href={`/motion?group=${ready.name.toLowerCase()}`} className={css.show} style={vars(ready, 0)}>
                <span aria-hidden className={`${css.play1} ${css[ready.name.toLowerCase()]}`}>{SHOWS[ready.name]()}</span>
                <span className={css.name}><span><span className="sr-only">Open </span>{ready.name}</span>{" "}<small>{count(ready)} components</small></span>
              </Link>
            ) : (
              <div aria-hidden className={css.idle}>
                <span>{[...NAME.toLowerCase()].map((letter, i) => <span key={i} style={{ "--i": i, color: party ? COLLECTIONS[i]!.color : undefined } as CSSProperties}>{letter}</span>)}</span>
                <small>{party ? "You know how to spell it" : loaded ? "Loading" : "Press a key"}</small>
              </div>
            )}
            <span aria-hidden className={css.glass} />
          </div>
        </div>
        <label className={css.dial} title="Roundness">
          <span aria-hidden style={{ rotate: `${(round - 50) * 2.7}deg` }} />
          <input id="dial" type="range" min={0} max={100} value={round} aria-label="Roundness of the whole site" onChange={(e) => setLook({ round: Number(e.target.value) })} />
        </label>
        <button type="button" className={css.speaker} aria-pressed={sound} aria-label="Sound" title={sound ? "Sound is on" : "Sound is off"} onClick={() => { setSound(!sound); turnSound(!sound); keySound() }} />
        <button type="button" className={css.play} aria-label={paused ? "Play the screen" : "Pause the screen"} title={paused ? "Play" : "Pause"} onClick={() => setPaused(!paused)}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>{paused ? <path d="M6 3.500v17L21 12z" /> : <path d="M5 4h5v16H5zM14 4h5v16h-5z" />}</svg>
        </button>
      </div>

      <div className={css.desk}>
        <div role="group" aria-label="Collections" className={css.deck}>
          <span aria-hidden className={css.plate} />
          <span aria-hidden className={css.well} />
          {COLLECTIONS.map((c, i) => <Key key={c.letter} c={c} i={i} loaded={loaded === c} down={down === c.letter} deep={deep} onPress={press} />)}
        </div>
      </div>
    </div>
  )
}
