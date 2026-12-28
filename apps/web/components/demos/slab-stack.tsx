"use client"

import Link from "next/link"
import { faces } from "@/components/home/faces"
import { SlabStack } from "@/registry/motion/slab-stack"

export default function Demo() {
  return <div className="w-full"><SlabStack label="Sections" linkAs={Link} slabs={faces()} defaultActive={1} size={0.62} className="mx-auto" /></div>
}
