"use client"

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react"
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react"

type LoupeProps = {
  /** Shown twice: once as it is, once enlarged. Keep it free of ids and form fields. */
  children: ReactNode
  /** Default 2.5 */
  zoom?: number
  /** Width of the glass in pixels. Default 132. */
  size?: number
  label?: string
  /** Applied to the content and its enlarged copy, so padding matches */
  className?: string
}

/** A magnifier that rests on real content, so text stays sharp at any zoom. */
export function Loupe({ children, zoom = 2.5, size = 132, label = "Magnifier. Arrow keys move it.", className = "" }: LoupeProps) {
  const box = useRef<HTMLDivElement>(null)
  const [area, setArea] = useState({ w: 0, h: 0 })
  const still = useReducedMotion()
  const goalX = useMotionValue(0)
  const goalY = useMotionValue(0)
  const x = useSpring(goalX, { stiffness: 480, damping: 38 })
  const y = useSpring(goalY, { stiffness: 480, damping: 38 })
  const held = useSpring(1, { stiffness: 500, damping: 26 })
  const left = useTransform(x, (v) => v - size / 2)
  const top = useTransform(y, (v) => v - size / 2)
  const innerX = useTransform(x, (v) => size / 2 - v * zoom)
  const innerY = useTransform(y, (v) => size / 2 - v * zoom)

  useEffect(() => {
    const el = box.current
    if (!el) return
    let first = true
    const watch = new ResizeObserver(() => {
      setArea({ w: el.clientWidth, h: el.clientHeight })
      if (first) {
        // Starts over the middle, off to one side, so both sizes can be compared.
        for (const [value, to] of [[goalX, el.clientWidth * 0.62], [goalY, el.clientHeight * 0.5]] as const) value.jump(to)
        x.jump(goalX.get())
        y.jump(goalY.get())
        first = false
      }
    })
    watch.observe(el)
    return () => watch.disconnect()
  }, [goalX, goalY, x, y])

  const move = (px: number, py: number): void => {
    const nx = Math.max(0, Math.min(area.w, px))
    const ny = Math.max(0, Math.min(area.h, py))
    goalX.set(nx)
    goalY.set(ny)
    if (still) {
      x.jump(nx)
      y.jump(ny)
    }
  }
  const follow = (e: PointerEvent<HTMLDivElement>): void => {
    if (e.pointerType !== "mouse" && !e.currentTarget.hasPointerCapture(e.pointerId)) return
    const rect = e.currentTarget.getBoundingClientRect()
    move(e.clientX - rect.left, e.clientY - rect.top)
  }
  const key = (e: KeyboardEvent): void => {
    const step = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key]
    if (!step) return
    e.preventDefault()
    const by = e.shiftKey ? 40 : 14
    move(goalX.get() + step[0] * by, goalY.get() + step[1] * by)
  }

  return (
    <div
      ref={box}
      role="group"
      tabIndex={0}
      aria-label={label}
      onKeyDown={key}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        held.set(1.08)
        follow(e)
      }}
      onPointerMove={follow}
      onPointerUp={() => held.set(1)}
      onPointerCancel={() => held.set(1)}
      className={`relative touch-none rounded-lg outline-offset-4 select-none ${className}`}
    >
      {children}
      <motion.div
        aria-hidden
        inert
        style={{ x: left, y: top, scale: held, width: size, height: size, opacity: area.w ? 1 : 0 }}
        className="pointer-events-none absolute top-0 left-0 rounded-[calc(var(--radius)*3.4)] bg-foreground p-[7px] shadow-[0_10px_28px_rgb(0_0_0/0.28)]"
      >
        <div className="relative size-full overflow-hidden rounded-[calc(var(--radius)*3.05)] bg-background">
          <motion.div style={{ x: innerX, y: innerY, scale: zoom, width: area.w, height: area.h, originX: 0, originY: 0, left: -7, top: -7 }} className={`absolute ${className}`}>{children}</motion.div>
          <span className="absolute inset-0 rounded-[inherit] shadow-[inset_0_2px_10px_rgb(0_0_0/0.22)]" />
        </div>
      </motion.div>
    </div>
  )
}
