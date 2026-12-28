export type ComponentInfo = {
  slug: string
  name: string
  summary: string
  /** Why it behaves the way it does */
  why: string
  use: string
  props: [name: string, type: string, note: string][]
  keys: [keys: string, action: string][]
  needs: string[]
}

export const COMPONENTS: ComponentInfo[] = [
  {
    slug: "hold-button", name: "Hold button", summary: "Confirms by holding, for actions that are hard to undo.",
    why: "A dialog asks people to read. A hold asks them to mean it. The fill shows how long is left, and letting go early drains it without doing anything. Screen readers cannot hold, so a plain click asks for a second click instead.",
    use: `<HoldButton onConfirm={deleteProject} doneLabel="Deleted">\n  Hold to delete\n</HoldButton>`,
    props: [["onConfirm", "() => void", "Runs once the hold completes"], ["holdFor", "number", "Milliseconds to hold. Default 900"], ["doneLabel", "ReactNode", "Shown after confirming"], ["askLabel", "ReactNode", "Shown when a screen reader clicks once"], ["disabled", "boolean", "Stops all input"]],
    keys: [["Hold Space or Enter", "Fills the button"], ["Release early", "Cancels"]], needs: ["motion"],
  },
  {
    slug: "morph-tabs", name: "Morph tabs", summary: "The pill stretches towards the tab you choose.",
    why: "The leading edge moves on a stiff spring and the trailing edge on a loose one, so the pill points in the direction of travel. The dark label is a clipped copy, which keeps every letter crisp while the edge passes over it.",
    use: `<MorphTabs\n  tabs={[\n    { value: "day", label: "Day", content: <Day /> },\n    { value: "week", label: "Week", content: <Week /> },\n  ]}\n/>`,
    props: [["tabs", "MorphTab[]", "value, label and optional content"], ["defaultValue", "string", "First tab when left out"], ["onValueChange", "(value: string) => void", "Runs on every change"], ["label", "string", "Names the group for screen readers"]],
    keys: [["Left and Right", "Moves between tabs"], ["Home and End", "First and last tab"]], needs: ["motion", "@base-ui/react"],
  },
  {
    slug: "number-roll", name: "Number roll", summary: "Each digit is a wheel that turns the way the number moved.",
    why: "Going from 9 to 10 rolls forward, and 10 to 9 rolls back, so the direction of change is visible before the digits are read. Places are counted from the right, so growing from 999 to 1,000 adds a wheel instead of rebuilding the number.",
    use: `<NumberRoll\n  value={total}\n  format={{ style: "currency", currency: "PHP" }}\n/>`,
    props: [["value", "number", "The number to show"], ["format", "Intl.NumberFormatOptions", "Currency, decimals, units"], ["locale", "string", "Default en"]],
    keys: [], needs: ["motion"],
  },
  {
    slug: "toast-stack", name: "Toast stack", summary: "Messages stack up, spread on hover and swipe away.",
    why: "Older messages stay visible as edges, so people know how many are waiting. Hovering or focusing spreads them and pauses their timers. Quick bursts never queue up behind an animation.",
    use: `// once, near the root\n<ToastStack />\n\n// anywhere\ntoast({ title: "Link copied" })`,
    props: [["limit", "number", "How many stay visible. Default 3"], ["toast()", "{ title, description?, timeout? }", "Adds a message from anywhere"]],
    keys: [["F6", "Moves focus to the messages"], ["Tab", "Reaches Dismiss"]], needs: ["@base-ui/react"],
  },
  {
    slug: "sheet", name: "Sheet", summary: "Follows your finger and keeps its speed when you let go.",
    why: "A flick closes it even over a short distance, because speed counts as much as position. The closing time comes from how hard you flicked. The backdrop fades with the drag, so it is clear what letting go will do.",
    use: `<Sheet\n  trigger={<button>Filters</button>}\n  title="Filters"\n>\n  <FilterForm />\n</Sheet>`,
    props: [["trigger", "ReactElement", "The button that opens it"], ["title", "string", "Heading, also read by screen readers"], ["description", "string", "Optional second line"], ["open, onOpenChange", "controlled state", "For opening it from code"]],
    keys: [["Escape", "Closes and returns focus"]], needs: ["@base-ui/react"],
  },
  {
    slug: "dock", name: "Dock", summary: "Icons grow as the pointer comes near.",
    why: "The size follows a smooth curve with no corners, so nothing jumps as the pointer passes from one icon to the next. Tab has the same effect from the keyboard. Touch leaves the row still, because there is no pointer to follow.",
    use: `<Dock\n  items={[\n    { label: "Home", icon: <HomeIcon />, onSelect: goHome },\n  ]}\n/>`,
    props: [["items", "DockItem[]", "label, icon, onSelect and optional active"], ["label", "string", "Names the toolbar"]],
    keys: [["Tab", "Moves along and enlarges"], ["Enter or Space", "Selects"]], needs: ["motion"],
  },
  {
    slug: "copy-button", name: "Copy button", summary: "Says when it copied, and says when it could not.",
    why: "The tick is drawn rather than swapped in, and the button's width follows its word. Browsers can refuse clipboard access, so there is a third state for that instead of a false “Copied”.",
    use: `<CopyButton text="npm install motion" />`,
    props: [["text", "string", "What to copy"]],
    keys: [["Enter or Space", "Copies"]], needs: ["motion"],
  },
  {
    slug: "expanding-cards", name: "Expanding cards", summary: "The card you press becomes the panel you read.",
    why: "Nothing new appears, so nobody has to work out where the panel came from. Closing sends it back to its place in the list. It is a real dialog, so focus stays inside until it closes.",
    use: `<ExpandingCards\n  cards={[\n    { id: "a", title: "Pro plan", summary: "₱900 a month", body: <Plan /> },\n  ]}\n/>`,
    props: [["cards", "ExpandingCard[]", "id, title, summary, body and optional media"], ["className", "string", "Layout of the list"]],
    keys: [["Enter", "Opens"], ["Escape", "Closes and returns focus"]], needs: ["motion", "@base-ui/react"],
  },
  {
    slug: "command-menu", name: "Command menu", summary: "Opens at once, and glides only for the arrow keys.",
    why: "People open this many times a day, so there is no entrance to sit through. The highlight sticks to the pointer without delay and slides only when the arrow keys move it, where the slide shows which way it went.",
    use: `<CommandMenu\n  open={open}\n  onOpenChange={setOpen}\n  items={[\n    { id: "new", group: "Files", label: "New file", onSelect: create },\n  ]}\n/>`,
    props: [["items", "CommandItem[]", "id, label, group, onSelect, optional icon and keywords"], ["open, onOpenChange", "controlled state", "You own when it opens"], ["placeholder", "string", "Label of the search field"], ["shortcut", "boolean", "Listens for Ctrl K and Command K. Default true"]],
    keys: [["Ctrl K or Command K", "Opens and closes"], ["Up and Down", "Moves the highlight"], ["Enter", "Runs the command"]], needs: ["motion", "@base-ui/react"],
  },
  {
    slug: "line-reveal", name: "Line reveal", summary: "Text rises line by line, wherever the lines break.",
    why: "Lines are measured after layout, so the effect is right at every width. The text is ordinary readable text until the moment it plays. It plays once, and never if someone prefers less motion.",
    use: `<LineReveal as="h2">\n  Good motion explains what changed.\n</LineReveal>`,
    props: [["children", "string", "Plain text"], ["as", "ElementType", "Default p"], ["stagger", "number", "Milliseconds between lines. Default 90"], ["duration", "number", "Milliseconds per line. Default 850"]],
    keys: [], needs: [],
  },
  {
    slug: "detent-range", name: "Detent range", summary: "A slider that settles on the values people want.",
    why: "Dragging near a marked value holds on to it, the way a good dial clicks. Arrow keys skip the snapping, so every value stays reachable. Underneath is a normal range input, so touch and screen readers need nothing extra.",
    use: `<DetentRange\n  label="Zoom"\n  value={zoom}\n  onValueChange={setZoom}\n  min={50}\n  max={200}\n  detents={[100, 150]}\n/>`,
    props: [["value, onValueChange", "number", "Controlled value"], ["label", "string", "Names the slider"], ["min, max, step", "number", "Default 0, 100 and 1"], ["detents", "number[]", "Values that hold on"], ["pull", "number", "Snap distance as a share of the range. Default 0.025"]],
    keys: [["Arrow keys", "One step"], ["Page Up and Page Down", "Larger steps"], ["Home and End", "Lowest and highest"]], needs: ["motion"],
  },
  {
    slug: "skeleton-swap", name: "Skeleton swap", summary: "Holds the space, then lets the content take over.",
    why: "If loading takes under 120 milliseconds no skeleton appears at all, because a flash feels slower than a blank. The skeleton and the content share one cell, so nothing moves when the swap happens.",
    use: `<SkeletonSwap\n  loading={isLoading}\n  skeleton={<Bone className="h-6 w-40" />}\n>\n  <h2>{project.name}</h2>\n</SkeletonSwap>`,
    props: [["loading", "boolean", "Swaps when it turns false"], ["skeleton", "ReactNode", "Built from Bone, sized like the content"], ["delay", "number", "Milliseconds before the skeleton shows. Default 120"]],
    keys: [], needs: ["motion"],
  },
]
