import type { Metadata } from "next"
import { ButtonLink } from "@/components/button"

export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[70vh] flex-col items-start justify-center gap-6 py-20 mid:items-center mid:text-center">
      <h1 className="display display-1 -ml-[0.035em] mid:ml-0">Nothing here</h1>
      <p className="lead max-w-[44ch]">The page may have moved, or the address has a typo.</p>
      <div className="flex gap-3"><ButtonLink href="/icons">Browse icons</ButtonLink><ButtonLink href="/" kind="quiet">Go home</ButtonLink></div>
    </div>
  )
}
