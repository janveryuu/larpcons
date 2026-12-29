"use client"

import { useState } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { DaylightClock } from "@/registry/motion/daylight-clock"

const CITIES = [
  { id: "manila", name: "Manila", zone: "Asia/Manila" },
  { id: "lisbon", name: "Lisbon", zone: "Europe/Lisbon" },
  { id: "new-york", name: "New York", zone: "America/New_York" },
]

export default function Demo() {
  const [city, setCity] = useState("manila")
  useAutoplay(() => setCity((now) => CITIES[(CITIES.findIndex((c) => c.id === now) + 1) % CITIES.length]!.id), 4200)
  return <DaylightClock cities={CITIES} city={city} onCityChange={setCity} />
}
