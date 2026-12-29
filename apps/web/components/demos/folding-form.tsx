"use client"

import { useRef, useState } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { FoldingForm } from "@/registry/motion/folding-form"

const STEPS = [
  { id: "who", title: "You", fields: [{ name: "name", label: "Name", autoComplete: "name" }] },
  { id: "where", title: "Reply to", fields: [{ name: "email", label: "Email", type: "email" as const, autoComplete: "email" }] },
  { id: "what", title: "Message", fields: [{ name: "note", label: "Message", placeholder: "Say hello" }] },
]
const SCRIPT: [step: number, values: Record<string, string>][] = [
  [0, {}], [0, { name: "Sean O’Brien" }], [1, { name: "Sean O’Brien" }], [1, { name: "Sean O’Brien", email: "sean@mail.example" }],
  [2, { name: "Sean O’Brien", email: "sean@mail.example" }], [2, { name: "Sean O’Brien", email: "sean@mail.example", note: "Is the red one still free?" }],
  [3, { name: "Sean O’Brien", email: "sean@mail.example", note: "Is the red one still free?" }], [3, { name: "Sean O’Brien", email: "sean@mail.example", note: "Is the red one still free?" }],
]

export default function Demo() {
  const [step, setStep] = useState(0)
  const [values, setValues] = useState<Record<string, string>>({})
  const turn = useRef(1)
  useAutoplay(() => {
    const [next, filled] = SCRIPT[turn.current++ % SCRIPT.length]!
    setStep(next)
    setValues(filled)
  }, 1050, 900)
  return (
    <div className="min-h-[344px]">
      <FoldingForm steps={STEPS} step={step} onStepChange={setStep} values={values} onValuesChange={setValues} onSubmit={() => new Promise((ok) => setTimeout(ok, 700))} />
    </div>
  )
}
