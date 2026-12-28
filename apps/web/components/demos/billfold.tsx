"use client"

import { Billfold } from "@/registry/motion/billfold"

export default function Demo() {
  return (
    <Billfold
      defaultOpen
      cards={[
        { id: "travel", name: "Travel", digits: "2718", holder: "Ada Reyes", background: "radial-gradient(120% 120% at 0% 0%, #7ff0ff, #1d6bff 46%, #0a1f7a)" },
        { id: "studio", name: "Studio", digits: "1618", holder: "Ada Reyes", background: "linear-gradient(115deg, #17171a, #3b3c42 44%, #17171a 62%)" },
        { id: "everyday", name: "Everyday", digits: "3141", holder: "Ada Reyes", background: "linear-gradient(120deg, #fffdf7, #dedbd1 52%, #fbfaf5)", ink: "#17171a" },
      ]}
    />
  )
}
