"use client"

import { useRef } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { AirTube, type TubeHandle } from "@/registry/motion/air-tube"

/** Stands in for your server. Uneven on purpose, like a real connection. */
function pretend(_: File, report: (progress: number) => void, signal: AbortSignal): Promise<void> {
  return new Promise((done, fail) => {
    let at = 0
    const timer = setInterval(() => {
      if (signal.aborted) { clearInterval(timer); fail(new Error("Stopped")); return }
      at = Math.min(1, at + 0.03 + Math.random() * 0.16)
      report(at)
      if (at === 1) { clearInterval(timer); done() }
    }, 210)
  })
}

const FILES = [["Holiday-photos.zip", 18.4e6], ["Invoice-March.pdf", 0.42e6], ["Demo-song.wav", 31.2e6]] as const

export default function Demo() {
  const tube = useRef<TubeHandle>(null)
  const turn = useRef(0)
  useAutoplay(() => {
    const [name, bytes] = FILES[turn.current++ % FILES.length]!
    const file = new File([""], name)
    Object.defineProperty(file, "size", { value: bytes })
    tube.current?.send(file)
  }, 5200, 1000)
  return <AirTube ref={tube} upload={pretend} />
}
