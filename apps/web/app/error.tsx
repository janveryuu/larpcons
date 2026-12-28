"use client"

import { Button, ButtonLink } from "@/components/button"

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="wrap flex min-h-[70vh] flex-col items-start justify-center gap-6 py-20 mid:items-center mid:text-center">
      <h1 className="display display-2">This page stopped working</h1>
      <p className="lead max-w-[44ch]">Nothing you saved is lost. Loading it again usually helps.</p>
      <div className="flex gap-3"><Button onClick={reset}>Load it again</Button><ButtonLink href="/" kind="quiet">Go home</ButtonLink></div>
    </div>
  )
}
