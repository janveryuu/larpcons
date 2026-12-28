"use client"

import { Envelope } from "@/registry/motion/envelope"

const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms))

export default function Demo() {
  // Type “fail” to see the letter come back.
  const send = async (message: string): Promise<void> => {
    await wait(900)
    if (message.toLowerCase() === "fail") throw new Error("Demo failure")
  }
  return <Envelope onSend={send} placeholder={"Dear team,\nwrite a short note and send it.\nWrite “fail” to see it come back."} />
}
