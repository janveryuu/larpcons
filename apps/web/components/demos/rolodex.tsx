"use client"

import { Rolodex } from "@/registry/motion/rolodex"

const PEOPLE = [["Ana Cruz", "Print and paper"], ["Ben Okafor", "Type design"], ["Chie Mori", "Animation"], ["Dara Lim", "Front end"], ["Eli Novak", "Sound"], ["Fay Santos", "Photography"], ["Gus Meyer", "Icons"]] as const

export default function Demo() {
  return (
    <Rolodex
      label="People"
      items={PEOPLE.map(([name, job]) => ({
        id: name,
        tab: name[0]!,
        content: (
          <>
            <p className="display text-[27px]">{name}</p>
            <p className="mt-1.5 text-[15px] text-muted-foreground">{job}</p>
            <div aria-hidden className="mt-5 grid gap-3 border-t pt-3">{[70, 48].map((w) => <span key={w} style={{ width: `${w}%` }} className="h-1.5 bg-foreground/15" />)}</div>
          </>
        ),
      }))}
    />
  )
}
