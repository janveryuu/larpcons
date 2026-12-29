import type { Metadata } from "next"
import { FontExplorer } from "@/components/fonts/explorer"

export const metadata: Metadata = {
  title: "Fonts",
  description: "Two open source variable fonts with a roundness slider: Display, drawn from zero for headlines, and Text, made for paragraphs.",
}

export default function FontsPage() {
  return (
    <>
      <h1 className="display display-2 wrap pt-[clamp(28px,2.6vw,40px)] pb-[clamp(20px,2vw,28px)] text-center">Two fonts</h1>
      <FontExplorer />
    </>
  )
}
