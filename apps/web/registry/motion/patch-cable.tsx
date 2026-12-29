"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react"

const W = 320
const H = 252
const OUT = { x: 86, y: 74 }
const FLOOR = { x: 190, y: 224 }
const REACH = 40

type PatchCableProps = {
  /** Where the cable starts */
  source: ReactNode
  /** Up to three places to connect */
  sockets: { id: string; label: string; icon?: ReactNode; /** Background of the icon. Any CSS background */ color?: string }[]
  value: string | null
  onValueChange: (value: string | null) => void
  /** Names the group for screen readers */
  label: string
  /** Colour of the cable */
  color?: string
  className?: string
}

/** Connect two things with a cable. Drag the plug, or press a socket. */
export function PatchCable({ source, sockets, value, onValueChange, label, color = "#f2602a", className = "" }: PatchCableProps) {
  const id = useId()
  const still = useReducedMotion()
  const gap = H / sockets.length
  const hole = (id: string): { x: number; y: number } => ({ x: 218, y: gap * (sockets.findIndex((s) => s.id === id) + 0.5) })
  const home = value ? hole(value) : FLOOR
  const x = useMotionValue(home.x)
  const y = useMotionValue(home.y)
  const lean = useMotionValue(value ? 0 : 8)
  // The belly of the cable lags behind the plug and swings a little.
  const lagX = useSpring(x, { stiffness: 110, damping: 9 })
  const lagY = useSpring(y, { stiffness: 110, damping: 9 })
  const [near, setNear] = useState<string | null>(null)
  const [held, setHeld] = useState(false)
  const [first] = useState(value)
  const [changed, setChanged] = useState(false)
  if (!changed && value !== first) setChanged(true)
  const cable = useTransform(() => {
    const [px, py] = [x.get(), y.get()]
    const tilt = (lean.get() * Math.PI) / 180
    const tx = px - 44 * Math.cos(tilt)
    const ty = py - 44 * Math.sin(tilt)
    const mx = Math.max(OUT.x + 8, Math.min((OUT.x + lagX.get()) / 2, tx - 40))
    const slack = Math.max(12, 150 - Math.hypot(tx - OUT.x, ty - OUT.y) * 0.5)
    const low = Math.min(H + 26, (OUT.y + lagY.get()) / 2 + slack)
    return `M${OUT.x} ${OUT.y}C${OUT.x + 28} ${OUT.y} ${mx - 22} ${low} ${mx} ${low}S${tx - 26 * Math.cos(tilt)} ${ty - 26 * Math.sin(tilt)} ${tx} ${ty}`
  })

  useEffect(() => {
    if (held) return
    const spring = still ? { duration: 0 } : ({ type: "spring", stiffness: 380, damping: 27 } as const)
    if (value && !still && Math.abs(y.get() - home.y) > 2) {
      // Lines up in front of the socket first, then goes in.
      const lineUp = [animate(x, home.x - 26, spring), animate(y, home.y, spring), animate(lean, 0, spring)]
      const plugIn = setTimeout(() => animate(x, home.x, { type: "spring", stiffness: 900, damping: 34 }), 240)
      return () => {
        clearTimeout(plugIn)
        lineUp.forEach((a) => a.stop())
      }
    }
    const moves = [animate(x, home.x, spring), animate(y, home.y, spring), animate(lean, value ? 0 : 8, spring)]
    return () => moves.forEach((a) => a.stop())
  }, [value, home.x, home.y, held, still, x, y, lean])

  const from = useRef({ x: 0, y: 0 })
  const drop = (): void => {
    setHeld(false)
    if (near !== value) onValueChange(near)
    setNear(null)
  }

  return (
    <div role="group" aria-label={label} style={{ width: W, height: H }} className={`relative select-none ${className}`}>
      <div style={{ top: OUT.y - 46 }} className="absolute left-0 grid h-[92px] w-[82px] place-items-center rounded-[calc(var(--radius)*1.200)] text-center text-[16px] leading-5 font-semibold bg-[linear-gradient(170deg,#555a65,#33363d_30%,#212328)] text-white shadow-[inset_0_1px_0_#ffffff75,inset_0_-1px_1px_#0009,0_9px_14px_-6px_#000b]">
        {source}
        {["top-[5px] left-[5px]", "top-[5px] right-[5px]", "bottom-[5px] left-[5px]", "right-[5px] bottom-[5px]"].map((spot) => <span key={spot} aria-hidden className={`absolute size-[5px] rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff,#6d737e)] shadow-[0_1px_1px_#000a] ${spot}`} />)}
      </div>
      {sockets.map((socket, i) => {
        const on = socket.id === value
        return (
          <button
            key={socket.id}
            type="button"
            aria-pressed={on}
            onClick={() => onValueChange(on ? null : socket.id)}
            style={{ top: gap * i + gap / 2 - 36 }}
            className={`absolute right-0 flex h-[72px] w-[104px] flex-col items-center justify-center gap-1.5 rounded-[calc(var(--radius)*1.200)] pl-2 text-[14px] leading-4 font-medium transition-[filter,translate] duration-150 active:translate-y-px active:brightness-90 bg-[linear-gradient(170deg,#555a65,#33363d_30%,#212328)] text-white shadow-[inset_0_1px_0_#ffffff75,inset_0_-1px_1px_#0009,0_9px_14px_-6px_#000b] ${near === socket.id ? "brightness-130" : "hover:brightness-110"}`}
          >
            {socket.icon ? <span style={{ background: socket.color ?? "linear-gradient(180deg,#8b919d,#4a4e57)" }} className="grid size-[34px] place-items-center rounded-[27%] shadow-[inset_0_1px_0.5px_#ffffffa8,inset_0_-1px_1px_#0004,0_2px_4px_#0008]">{socket.icon}</span> : null}
            {socket.label}
            {/* The socket, seen from the side: a threaded steel collar */}
            <span aria-hidden className="absolute top-1/2 -left-[9px] h-[34px] w-[9px] -translate-y-1/2 rounded-l-[3px] bg-[linear-gradient(180deg,#50555f,#fff_24%,#a7adb8_50%,#eceef2_68%,#454a53)] shadow-[-2px_3px_4px_#0007]"><span className="absolute inset-0 rounded-[inherit] bg-[repeating-linear-gradient(90deg,#0000_0_2px,#0005_2px_3px)]" /></span>
            <span aria-hidden className={`absolute top-2.5 right-2.5 size-2 rounded-full transition-[background-color,box-shadow] duration-200 ${on ? "bg-[#58f08d] shadow-[0_0_8px_2px_#58f08daa,inset_0_1px_1px_#fff] delay-300" : "bg-[#0c0d0f] shadow-[inset_0_1px_2px_#000,0_1px_0_#ffffff3d]"}`} />
            {on && changed && !still ? <motion.span key="pulse" aria-hidden initial={{ scale: 1, opacity: 0.8 }} animate={{ scale: 4.5, opacity: 0 }} transition={{ duration: 0.7, delay: 0.34, ease: "easeOut" }} className="absolute top-2.5 right-2.5 size-2 rounded-full border border-[#58f08d]" /> : null}
          </button>
        )
      })}
      <svg viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden>
        <defs>
          <linearGradient id={`${id}metal`} x2="0" y2="1"><stop stopColor="#565b65" /><stop offset=".26" stopColor="#fff" /><stop offset=".55" stopColor="#a3a9b4" /><stop offset=".74" stopColor="#eceef2" /><stop offset="1" stopColor="#454a53" /></linearGradient>
          <filter id={`${id}soft`} x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="4" /></filter>
        </defs>
        <motion.path d={cable} transform="translate(3 11)" fill="none" stroke="#000" strokeOpacity=".5" strokeWidth="8" filter={`url(#${id}soft)`} />
        <g fill="none" strokeLinecap="round"><motion.path d={cable} stroke={`color-mix(in srgb, ${color} 45%, #1a0500)`} strokeWidth="10" /><motion.path d={cable} stroke={color} strokeWidth="7.500" /><motion.path d={cable} transform="translate(-.5 -1.800)" stroke="#fff" strokeOpacity=".5" strokeWidth="1.800" /></g>
        <rect x={OUT.x - 5} y={OUT.y - 13} width="8" height="26" rx="2" fill={`url(#${id}metal)`} /><rect x={OUT.x + 2} y={OUT.y - 9} width="15" height="18" rx="4" fill={`color-mix(in srgb, ${color} 78%, #1a0500)`} /><rect x={OUT.x + 3} y={OUT.y - 7} width="13" height="3" rx="1.500" fill="#fff" opacity=".4" />
      </svg>
      {/* The sockets do the same job from the keyboard, so the plug stays out of the tab order. */}
      <motion.div
        aria-hidden
        style={{ x, y, rotate: lean, originX: 1 }}
        onPanStart={() => {
          from.current = { x: x.get(), y: y.get() }
          setHeld(true)
        }}
        onPan={(_, info) => {
          const nx = Math.max(60, Math.min(W - 60, from.current.x + info.offset.x))
          const ny = Math.max(0, Math.min(H, from.current.y + info.offset.y))
          x.jump(nx)
          y.jump(ny)
          lean.set(lean.get() * 0.8 + Math.max(-28, Math.min(28, info.velocity.y * 0.03)) * 0.2)
          setNear(sockets.find((s) => Math.hypot(hole(s.id).x - nx, hole(s.id).y - ny) < REACH)?.id ?? null)
        }}
        onPanEnd={drop}
        className="absolute -top-[22px] -left-[60px] z-1 h-11 w-[72px] cursor-grab touch-none active:cursor-grabbing"
      >
        <svg viewBox="0 0 72 44" className="absolute inset-0 size-full overflow-visible [filter:drop-shadow(0_5px_4px_#0008)]">
          <rect x="50" y="17.500" width="17" height="9" rx="2.500" fill={`url(#${id}metal)`} /><path d="M56.500 17.500v9M61 17.500v9" stroke="#0a0a0b" strokeWidth="1.300" />
          <path d="M6 18.500q8-1 12-6.500h30q4 0 4 4v12q0 4-4 4H18q-4-5.500-12-6.500z" fill={color} /><path d="M6 18.500q8-1 12-6.500h30q4 0 4 4v2H6zM6 25.500q8 1 12 6.500h30q4 0 4-4v-2z" fill="#1a0500" fillOpacity=".16" /><path d="M17 15.500h31" stroke="#fff" strokeOpacity=".62" strokeWidth="2.200" strokeLinecap="round" />
          <path d="M24 13.500v17M28.500 13.500v17M33 13.500v17" stroke="#1a0500" strokeOpacity=".42" strokeWidth="1.700" strokeLinecap="round" /><rect x="47" y="11" width="5" height="22" rx="1.500" fill={`url(#${id}metal)`} />
        </svg>
      </motion.div>
    </div>
  )
}
