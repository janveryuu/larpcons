/** Eight collections, one for each letter of the name. Each has its own key, cartridge and colour on the homepage. */
export const COLLECTIONS = [
  { letter: "L", name: "Lists", color: "#ff5a2b", ink: "#1c0700", icon: "list" },
  { letter: "A", name: "Actions", color: "#f5c21b", ink: "#221900", icon: "cursor" },
  { letter: "R", name: "Reveals", color: "#1dab6e", ink: "#00190d", icon: "gift" },
  { letter: "P", name: "Pickers", color: "#35bdea", ink: "#001b26", icon: "sliders" },
  { letter: "C", name: "Cards", color: "#2f62ff", ink: "#ffffff", icon: "wallet" },
  { letter: "O", name: "Overlays", color: "#ff86b8", ink: "#2b0014", icon: "layers" },
  { letter: "N", name: "Navigation", color: "#26272d", ink: "#ffffff", icon: "location" },
  { letter: "S", name: "Status", color: "#ebe7dd", ink: "#17171a", icon: "bell" },
] as const

export type Collection = (typeof COLLECTIONS)[number]
export type Group = Collection["name"]
export const collection = (name: Group): Collection => COLLECTIONS.find((c) => c.name === name)!

/** Components that ship in black and white wear the colour of their collection on this site, through --primary. */
export function tint(name: Group): Record<string, string> {
  if (name === "Navigation" || name === "Status") return {}
  const { color, ink } = collection(name)
  return { "--primary": color, "--primary-foreground": ink }
}
