import type { Metadata } from "next"
import { MotionWall } from "@/components/motion-wall"
import { PageHead } from "@/components/page-head"
import { COMPONENTS } from "@/lib/components"

export const metadata: Metadata = {
  title: "Motion",
  description: `${COMPONENTS.length} React motion components you copy into your project. Interruptible, keyboard ready and calm when people ask for less motion.`,
}

export default function MotionPage() {
  return (
    <>
      <PageHead short title="Motion you can press">
        {COMPONENTS.length} components for React, most of them built on an object you already know how to use. Each works from the keyboard and has a calmer version for people who prefer less motion.
      </PageHead>
      <MotionWall />
    </>
  )
}
