"use client"

import { useState } from "react"
import { Button } from "@/components/button"
import { DominoSteps } from "@/registry/motion/domino-steps"

const STEPS = ["Create account", "Add a photo", "Invite a friend", "Pick a plan", "Say hello"]

export default function Demo() {
  const [done, setDone] = useState(2)
  return (
    <div className="grid gap-5">
      <DominoSteps steps={STEPS} value={done} label="Setup" />
      <div className="grid grid-cols-2 gap-2">
        <Button kind="quiet" disabled={!done} onClick={() => setDone((n) => n - 1)}>Back</Button>
        {done < STEPS.length ? <Button onClick={() => setDone((n) => n + 1)}>Finish step</Button> : <Button onClick={() => setDone(0)}>Start over</Button>}
      </div>
    </div>
  )
}
