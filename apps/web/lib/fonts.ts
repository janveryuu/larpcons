import { SITE } from "@/lib/site"

const face = (family: string, file: string, weight: string): string => `@font-face {
  font-family: "${family}";
  src: url("/fonts/${file}") format("woff2");
  font-weight: ${weight};
  font-display: swap;
}`

/** Heights are in font units, read from the font files. */
export const FONTS = [
  {
    id: "display", name: "Display", family: `${SITE.name} Display`, className: "display", job: "For headlines, numbers and logos",
    about: "Drawn from zero. Its curves run from square to circular on the same scale as the icons.",
    weight: [300, 800, 550], color: "#ff5a2b", ink: "#1c0700",
    metrics: { unit: 1000, top: 960, capital: 710, small: 530, below: -200, bottom: -240 },
    files: [
      ["LarpconsDisplay-Variable.woff2", "For websites", "47 KB, weight 300 to 800, roundness 0 to 100"],
      ["LarpconsDisplay-Variable.ttf", "For design apps", "TTF for Figma and your computer"],
    ],
    css: `${face(`${SITE.name} Display`, "LarpconsDisplay-Variable.woff2", "300 800")}

h1, h2 {
  font-family: "${SITE.name} Display", sans-serif;
  font-weight: 550;
  letter-spacing: -0.03em;
  font-variation-settings: "ROND" 60; /* 0 sharp, 100 round */
}`,
  },
  {
    id: "text", name: "Text", family: `${SITE.name} Text`, className: "font-sans tracking-[-0.02em]", job: "For paragraphs, forms and tables",
    about: "Made for reading. Squarer bowls than the fonts it grew from, and an l with a tail, so Il1 never gets confusing.",
    weight: [400, 700, 500], color: "#2f62ff", ink: "#ffffff",
    metrics: { unit: 2048, top: 1984, capital: 1490, small: 1109, below: -402, bottom: -494 },
    files: [
      ["LarpconsText-Web.woff2", "For websites", "113 KB, Western European letters, weight 400 to 700, roundness 0 to 100"],
      ["LarpconsText-Variable.woff2", "For websites, everything", "973 KB, adds Cyrillic, Vietnamese, weight 100 to 900 and optical size"],
      ["LarpconsText-Variable.ttf", "For design apps", "TTF for Figma and your computer"],
    ],
    css: `${face(`${SITE.name} Text`, "LarpconsText-Web.woff2", "400 700")}

body {
  font-family: "${SITE.name} Text", sans-serif;
  font-variation-settings: "ROND" 60; /* 0 sharp, 100 round */
}
table {
  font-variant-numeric: tabular-nums;
}`,
  },
] as const
export type Font = (typeof FONTS)[number]
