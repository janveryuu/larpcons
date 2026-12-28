import type { Metadata } from "next"
import { DemoCell } from "@/components/demo-cell"
import { PageHead } from "@/components/page-head"
import { COMPONENTS } from "@/lib/components"

export const metadata: Metadata = {
  title: "Motion",
  description: `${COMPONENTS.length} React motion components you copy into your project. Interruptible, keyboard ready and calm when people ask for less motion.`,
}

export default function MotionPage() {
  return (
    <>
      <PageHead title="Motion you can press">
        {COMPONENTS.length} components for React. Each one can be interrupted halfway, works from the keyboard and has a calmer version for people who prefer less motion.
      </PageHead>
      <div className="overflow-hidden border-t">
        <ul className="-mr-px -mb-px grid md:grid-cols-2 xl:grid-cols-3">
          {COMPONENTS.map((item) => <DemoCell key={item.slug} item={item} />)}
        </ul>
      </div>
    </>
  )
}
