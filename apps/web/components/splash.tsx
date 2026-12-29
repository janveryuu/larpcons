import type { CSSProperties } from "react"
import { COLLECTIONS } from "@/lib/collections"
import { splashRun } from "@/lib/splash"

/** The name in eight columns, one per letter, each in the colour of its key on the console. They lift like a curtain. */
export function Splash() {
  return (
    <>
      <div id="splash" aria-hidden>
        {COLLECTIONS.map(({ letter, color, ink }, i) => (
          <div key={letter} style={{ "--i": i, background: color, color: ink } as CSSProperties}><span>{letter.toLowerCase()}</span></div>
        ))}
        {/* One dot of each effect the site uses, so none of them is new when you meet it. */}
        <p className="warm"><i /><i /><i /><i /><i /><i /><i /><i /></p>
      </div>
      <script dangerouslySetInnerHTML={{ __html: splashRun }} />
    </>
  )
}
