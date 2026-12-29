"use client"

import { useRef } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { FountainPen, type PenHandle } from "@/registry/motion/fountain-pen"

/** “Lola”, with a line under it. */
const LOLA: [number, number][] = [
  [58, 66], [68, 44], [84, 30], [93, 38], [83, 66], [68, 96], [55, 110], [46, 105], [54, 96], [74, 103], [94, 110], [106, 102],
  [114, 88], [122, 81], [113, 83], [107, 96], [113, 109], [125, 105], [129, 91], [121, 81], [131, 87], [142, 84],
  [155, 64], [166, 40], [163, 27], [154, 38], [149, 70], [150, 98], [158, 109], [168, 101],
  [178, 87], [189, 81], [180, 81], [171, 94], [175, 109], [187, 104], [195, 84], [192, 98], [197, 109], [210, 101],
  [232, 88], [258, 86], [268, 96], [240, 116], [174, 126], [112, 130], [80, 126], [128, 118], [206, 113], [282, 106],
]

export default function Demo() {
  const pen = useRef<PenHandle>(null)
  useAutoplay(() => pen.current?.write(LOLA), 5600, 900)
  return <FountainPen ref={pen} name="Lola Reyes, tenant" label="Sign the lease" />
}
