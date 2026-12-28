"use client"

import { useEffect, useRef, type ElementType } from "react"

/**
 * Text rises line by line, wherever the lines happen to break.
 * It is plain readable text until the animation starts, so nothing is lost without JavaScript.
 */
export function LineReveal({ children, as: Tag = "p", stagger = 90, duration = 850, className }: { children: string; as?: ElementType; stagger?: number; duration?: number; className?: string }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      watch.disconnect()
      let top = -Infinity
      let line = -1
      for (const word of el.querySelectorAll<HTMLElement>("[data-word]")) {
        if (word.offsetTop > top + 2) {
          top = word.offsetTop
          line++
        }
        word.firstElementChild?.animate(
          [{ transform: "translateY(112%)" }, { transform: "none" }],
          { duration, delay: line * stagger, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }
        )
      }
    })
    watch.observe(el)
    return () => watch.disconnect()
  }, [children, stagger, duration])

  return (
    <Tag ref={ref} className={className}>
      {children.split(/\s+/).map((word, i) => (
        <span key={i}>
          <span data-word className="-mb-[0.22em] inline-block overflow-clip pb-[0.22em] align-bottom">
            <span className="inline-block">{word}</span>
          </span>{" "}
        </span>
      ))}
    </Tag>
  )
}
