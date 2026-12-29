export const FAQ: [question: string, answer: string][] = [
  ["Can I use this in paid work?", "Yes. Code and icons use the MIT licence and the fonts use the SIL Open Font License. You can ship them in client work and commercial products. You cannot sell the font files on their own."],
  ["Do the animations slow my site down?", "An animated icon adds about 1 KB compressed and needs no animation library. It only listens for the pointer and keyboard focus, and it uses the browser’s own animation engine. If you want no motion at all, import from the static entry."],
  ["Does it work without React?", "The icons do. Every icon is also a plain SVG file in four styles and three levels of roundness, with nothing to run. The motion components need React."],
  ["How do I change the colour?", "Icons use the text colour around them. Set a text colour on the icon or anything above it. The lit, body and shade tones are all made from it."],
  ["What happens when someone prefers less motion?", "Icons stay still, and components switch to a plain change or a short fade. Nothing is hidden and nothing stops working."],
  ["Did you trace another icon set?", "No. Every icon is written as points in our own drawing code, and you can read them in the repository. The headline typeface is drawn the same way. The text typeface is adapted from Allo, which began from Inter, and both are credited."],
  ["An icon I need is missing. What now?", "Install the Draw skill and ask your coding agent for it. The skill teaches the rules of the set and checks the result."],
]
