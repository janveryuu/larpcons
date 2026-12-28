"use client"

import { useEffect, useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "motion/react"

/** One grey block. Give it the size of the thing it stands for. */
export function Bone({ className = "" }: { className?: string }) {
  return <span className={`block animate-pulse rounded-md bg-foreground/10 motion-reduce:animate-none ${className}`} />
}

/**
 * Holds the space while something loads, then lets the content take over in place.
 * Fast loads never flash a skeleton: it waits `delay` before appearing.
 */
export function SkeletonSwap({ loading, skeleton, children, delay = 120, className = "" }: { loading: boolean; skeleton: ReactNode; children: ReactNode; delay?: number; className?: string }) {
  const [late, setLate] = useState(false)
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLate(true), delay)
    return () => {
      clearTimeout(timer)
      setLate(false)
    }
  }, [loading, delay])

  return (
    <div aria-busy={loading} className={`grid [&>*]:col-start-1 [&>*]:row-start-1 ${className}`}>
      <AnimatePresence initial={false}>
        {loading ? (
          <motion.div key="skeleton" aria-hidden initial={{ opacity: 0 }} animate={{ opacity: late ? 1 : 0 }} exit={{ opacity: 0, filter: "blur(4px)" }} transition={{ duration: 0.25 }}>
            {skeleton}
          </motion.div>
        ) : (
          <motion.div key="content" initial={{ opacity: 0, filter: "blur(4px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
      <span className="sr-only" role="status">{loading ? "Loading" : ""}</span>
    </div>
  )
}
