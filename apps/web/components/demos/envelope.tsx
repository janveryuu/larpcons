"use client"

import { useRef } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { Envelope, type EnvelopeHandle } from "@/registry/motion/envelope"

const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms))

const NOTE = ["Dear Leo,", "Dear Leo,\nthe garden is", "Dear Leo,\nthe garden is out at last.", "Dear Leo,\nthe garden is out at last.\nCome and see it.", "Dear Leo,\nthe garden is out at last.\nCome and see it.\nMaya"]

export default function Demo() {
  const letter = useRef<EnvelopeHandle>(null)
  const beat = useRef(0)
  useAutoplay(() => {
    const at = beat.current++ % 13
    if (at < NOTE.length) letter.current?.write(NOTE[at]!)
    else if (at === NOTE.length + 1) letter.current?.send()
    else if (at === 12) letter.current?.again()
  }, 560, 500)
  // Type “fail” to see the letter come back.
  const send = async (message: string): Promise<void> => {
    await wait(900)
    if (message.toLowerCase() === "fail") throw new Error("Demo failure")
  }
  return <Envelope ref={letter} onSend={send} placeholder={"Dear team,\nwrite a short note and send it.\nWrite “fail” to see it come back."} />
}
