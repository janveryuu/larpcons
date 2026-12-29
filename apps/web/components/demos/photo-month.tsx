"use client"

import { useRef, useState } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { PhotoMonth, type MonthPhoto } from "@/registry/motion/photo-month"

/** Small painted scenes, so this page downloads no pictures. Use your own photos. */
const paint = (body: string): string => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 212 212"><defs><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .5 0"/></filter><filter id="b"><feGaussianBlur stdDeviation="5"/></filter><filter id="s"><feGaussianBlur stdDeviation="1.6"/></filter></defs>${body}<rect width="212" height="212" filter="url(#n)" opacity=".16" style="mix-blend-mode:overlay"/></svg>`)}`
const fade = (id: string, ...stops: string[]): string => `<linearGradient id="${id}" x2="0" y2="1">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>`
const SEA = paint(`${fade("k", "#2b4c8c", "#e2788a", "#ffb45e", "#ffe09a")}${fade("w", "#f08a5b", "#7a4a78", "#1c2a55")}<path fill="url(#k)" d="M0 0h212v124H0z"/><circle cx="136" cy="110" r="46" fill="#ffe9a8" opacity=".5" filter="url(#b)"/><circle cx="136" cy="112" r="19" fill="#fff6d2"/><path fill="url(#w)" d="M0 122h212v90H0z"/><g fill="#ffe3a0" filter="url(#s)"><path d="M118 125h36v3h-36zM108 134h58v3h-58zM122 144h34v3h-34zM100 156h76v4h-76zM126 170h26v4h-26z" opacity=".85"/></g><path d="M0 128q24-20 52-18t34 14z" fill="#2c2748"/><path d="M36 176l44-3-8 11H44zM58 172v-44l24 38z" fill="#1a1a33"/>`)
const PEAK = paint(`${fade("k", "#2f7fd6", "#a9d9f7", "#f3fbff")}${fade("m", "#5a6f92", "#2b3a57")}<path fill="url(#k)" d="M0 0h212v212H0z"/><g fill="#fff" filter="url(#b)" opacity=".9"><ellipse cx="42" cy="52" rx="34" ry="9"/><ellipse cx="172" cy="36" rx="40" ry="8"/></g><path fill="#8fa9c9" d="M0 142l44-52 30 34 38-66 46 64 24-28 30 40v78H0z"/><path fill="url(#m)" d="M-10 184 62 84l26 34 14-16 72 92z"/><path d="M62 84l26 34-10-4-7 10-11-13-9 12-8-6zM102 102l28 36-13-5-7 8-9-11-10 6z" fill="#fff"/><path d="M0 172q60-26 212 6v34H0z" fill="#2f6b46"/><path d="M0 188q90-18 212 8v16H0z" fill="#1c4a33"/><g fill="#143726"><path d="M20 190l9-30 9 30zM40 194l8-26 8 26zM168 192l10-34 10 34zM188 196l8-26 8 26z"/></g>`)
const CITY = paint(`${fade("k", "#0b1238", "#2c2f78", "#c0527a", "#ff9d62")}<path fill="url(#k)" d="M0 0h212v212H0z"/><g fill="#fff"><circle cx="30" cy="24" r="1.300"/><circle cx="74" cy="44" r="1"/><circle cx="160" cy="26" r="1.400"/><circle cx="118" cy="16" r="1"/><circle cx="194" cy="58" r="1"/></g><path fill="#272a5c" d="M0 118h22V92h26v30h16V76h24v44h20V96h30v-28h22v44h20V88h32v124H0z"/><path fill="#0d1030" d="M0 150h30v-26h28v22h22v-42h34v48h22v-30h30v24h20v-34h26v120H0z"/><g fill="#ffd37a"><path d="M8 160h4v5H8zM18 160h4v5h-4zM8 174h4v5H8zM36 134h4v5h-4zM46 134h4v5h-4zM36 150h4v5h-4zM86 112h5v6h-5zM98 112h5v6h-5zM86 128h5v6h-5zM98 144h5v6h-5zM86 160h5v6h-5zM142 132h4v5h-4zM154 148h4v5h-4zM142 164h4v5h-4zM192 122h4v5h-4zM202 138h4v5h-4zM192 154h4v5h-4z"/></g>`)
const TULIP = paint(`${fade("k", "#8fd0f5", "#eaf7ff")}<path fill="url(#k)" d="M0 0h212v212H0z"/><path fill="#6fae58" d="M0 92h212v120H0z"/><g filter="url(#s)"><path fill="#ffcf3f" d="M0 94h212v10H0z"/><path fill="#ff8a3d" d="M0 104h212v13H0z"/><path fill="#ff5b7a" d="M0 117h212v18H0z"/></g>${Array.from({ length: 26 }, (_, i) => { const x = (i * 47) % 218, y = 140 + ((i * 29) % 62), s = 0.7 + (y - 140) / 70; return `<g transform="translate(${x} ${y}) scale(${s.toFixed(2)})"><path d="M0 8V34" stroke="#3b7a3a" stroke-width="3"/><path d="M-10-8Q-12 12 0 12T10-8L5-1 0-11-5-1z" fill="${["#f0263f", "#ff5b3a", "#ffd23c", "#ff7fae"][i % 4]}"/><path d="M-6-3Q-7 8-1 10" stroke="#fff" stroke-opacity=".45" stroke-width="1.800" fill="none"/></g>` }).join("")}<path d="M150 92V62l-3-4h20l-3 4v30zM157 58l-24-15M157 58l15-24M157 58l24 15M157 58l-15 24" stroke="#5a3b22" stroke-width="3.500" fill="#e9dcc3"/>`)

const PHOTOS: MonthPhoto[] = [
  { day: 4, src: PEAK, alt: "Snow on a mountain above a pine forest", caption: "First snow up top" },
  { day: 11, src: CITY, alt: "City lights at dusk", caption: "Maya’s rooftop" },
  { day: 16, src: SEA, alt: "A small boat at sunset", caption: "Last swim" },
  { day: 27, src: TULIP, alt: "A field of tulips and a windmill", caption: "Got lost, no regrets" },
]
const ORDER = [16, null, 4, null, 27, null, 11, null]

export default function Demo() {
  const [day, setDay] = useState<number | null>(null)
  const turn = useRef(0)
  useAutoplay(() => setDay(ORDER[turn.current++ % ORDER.length]!), 1700, 1000)
  return <PhotoMonth year={2026} month={9} photos={PHOTOS} day={day} onDayChange={setDay} />
}
