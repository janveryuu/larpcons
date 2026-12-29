"use client"

import { useRef, useState } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { Cassette } from "@/registry/motion/cassette"

const RATE = 22050
const NOTES = [0, 7, 12, 16, 14, 7, 11, 14, 9, 4, 12, 16, 14, 11, 7, 4, 5, 9, 12, 17, 16, 12, 7, 4, 2, 5, 9, 14, 7, 11, 14, 19]

/** A short tune written as a WAV file, so the demo needs no download. */
function tune(): string {
  const step = 0.42
  const size = Math.floor(RATE * (NOTES.length * step + 1.6))
  const mix = new Float32Array(size)
  NOTES.forEach((note, i) => {
    const pitch = 196 * 2 ** (note / 12)
    const from = Math.floor(i * step * RATE)
    for (let n = 0; n < RATE * 1.8 && from + n < size; n++) {
      const t = n / RATE
      mix[from + n]! += Math.min(1, t * 120) * Math.exp(-t * 3) * (Math.sin(2 * Math.PI * pitch * t) + 0.3 * Math.sin(4 * Math.PI * pitch * t) * Math.exp(-t * 5)) * 0.22
    }
  })
  const data = new DataView(new ArrayBuffer(44 + size * 2))
  const text = (at: number, word: string): void => [...word].forEach((c, i) => data.setUint8(at + i, c.charCodeAt(0)))
  text(0, "RIFF"); data.setUint32(4, 36 + size * 2, true); text(8, "WAVEfmt ")
  data.setUint32(16, 16, true); data.setUint16(20, 1, true); data.setUint16(22, 1, true); data.setUint32(24, RATE, true)
  data.setUint32(28, RATE * 2, true); data.setUint16(32, 2, true); data.setUint16(34, 16, true); text(36, "data"); data.setUint32(40, size * 2, true)
  mix.forEach((v, i) => data.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32000, true))
  return URL.createObjectURL(new Blob([data.buffer], { type: "audio/wav" }))
}

const PLACES = [0.34, 0.72, 0.5, 1, 0]

export default function Demo() {
  const [glance, setGlance] = useState<number>()
  const turn = useRef(0)
  useAutoplay(() => setGlance(PLACES[turn.current++ % PLACES.length]!), 2100, 600)
  return <Cassette src={tune} title="Slow morning" note="Side A" glance={glance} />
}
