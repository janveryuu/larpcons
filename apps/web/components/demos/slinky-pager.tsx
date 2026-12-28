"use client"

import { useState } from "react"
import { SlinkyPager } from "@/registry/motion/slinky-pager"

export default function Demo() {
  const [page, setPage] = useState(2)
  return <SlinkyPager count={6} page={page} onPageChange={setPage} />
}
