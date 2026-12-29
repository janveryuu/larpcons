"use client"

import { useState, type ComponentProps } from "react"
import Link from "next/link"

/** For the heavy pages: they only load ahead once someone points at the link. */
export function LateLink(props: ComponentProps<typeof Link>) {
  const [near, setNear] = useState(false)
  return <Link {...props} prefetch={near ? null : false} onPointerEnter={() => setNear(true)} onFocus={() => setNear(true)} />
}
