/** What someone wants to do, which is how people look for a component */
export const GROUPS = ["Act", "Enter", "Browse", "Reveal", "Feedback"] as const
export type Group = (typeof GROUPS)[number]

export type ComponentInfo = {
  slug: string
  group: Group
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
    slug: "slab-stack", group: "Browse", name: "Slab stack", summary: "One block cut into slabs that lift apart where you point.",
    why: "Everything starts as a single block, so it is clear the parts belong together. Pointing at a slab lifts the ones above it out of the way instead of opening a panel somewhere else. The corners follow --radius, from a cube to a cylinder.",
    use: `<SlabStack\n  label="Sections"\n  slabs={[\n    { id: "icons", label: "Icons", href: "/icons", face: <IconGrid /> },\n    { id: "type", label: "Type", href: "/type", face: <Letters /> },\n  ]}\n/>`,
    props: [["slabs", "Slab[]", "id, label, href, face and optional note and tone"], ["label", "string", "Names the list of links"], ["size", "number", "Scales the block. Default 1"], ["defaultActive", "number", "Slab that is open at the start. Default 0"], ["linkAs", "ElementType", "Your router's link. Default a"]],
    keys: [["Tab", "Moves through the slabs and opens each one"], ["Enter", "Follows the link"]], needs: ["motion"],
  },
  {
    slug: "envelope", group: "Act", name: "Envelope", summary: "Folds your message, seals it and sends it off.",
    why: "Each step happens while the message is really being sent, so the animation covers the wait. If sending fails, the letter comes back out and unfolds with every word still there. That is the part most forms get wrong.",
    use: `<Envelope\n  onSend={async (message) => {\n    await sendMessage(message)\n  }}\n/>`,
    props: [["onSend", "(message: string) => void | Promise<void>", "Reject to hand the letter back"], ["label", "string", "Names the text field. Default Message"], ["placeholder", "string", "Shown while the letter is empty"], ["maxLength", "number", "Default 110, which fits the page"], ["sentLabel, failedLabel", "string", "What to say afterwards"]],
    keys: [["Tab", "From the letter to Send"], ["Enter on Send", "Sends"]], needs: ["motion"],
  },
  {
    slug: "zipper", group: "Reveal", name: "Zipper", summary: "Drag the zip and the two sides come apart, tooth by tooth.",
    why: "The opening depends only on where the slider is, so it can stop anywhere and go back. The pull tab swings with your speed. Underneath is a normal range input, which gives touch, arrow keys and screen readers for free.",
    use: `<Zipper label="Open the pouch">\n  <Surprise />\n</Zipper>`,
    props: [["children", "ReactNode", "What is inside"], ["label", "string", "Names the slider"], ["value, onValueChange", "number", "0 closed, 1 open. Optional"], ["defaultValue", "number", "Where it starts. Default 0"]],
    keys: [["Arrow keys", "Move the slider"], ["Home and End", "Close and open fully"]], needs: ["motion"],
  },
  {
    slug: "peel-note", group: "Act", name: "Peel note", summary: "Sticky notes that fold exactly where you pull.",
    why: "The fold line sits halfway between the corner and your finger, which is how paper behaves. Pull far enough, or flick, and the note comes off. Let go early and it sticks back down. A plain press does the same job.",
    use: `<PeelNote\n  notes={[\n    { id: "a", content: "Water the plants" },\n    { id: "b", content: "Call the printer" },\n  ]}\n  onDismiss={(id) => markDone(id)}\n  empty={<p>All clear</p>}\n/>`,
    props: [["notes", "{ id, content }[]", "Top note first"], ["onDismiss", "(id: string) => void", "Runs when a note comes off"], ["empty", "ReactNode", "Shown once every note is gone"], ["label", "string", "Names the corner button"]],
    keys: [["Tab", "Reaches the corner, which lifts"], ["Enter or Space", "Peels the note off"]], needs: ["motion"],
  },
  {
    slug: "shredder", group: "Act", name: "Shredder", summary: "Deletes a page in strips, and puts it back if you undo.",
    why: "Nothing is deleted while the strips fall. Your code runs only when the time to undo is over, so undo is honest instead of a restore from the bin. The bar on the machine shows how long is left.",
    use: `<Shredder name="Old invoice" onDelete={() => deleteFile(id)}>\n  <Preview />\n</Shredder>`,
    props: [["name", "string", "What is being deleted"], ["onDelete", "() => void", "Runs after the time to undo"], ["undoFor", "number", "Milliseconds to change your mind. Default 5000"], ["children", "ReactNode", "What the page shows"]],
    keys: [["Enter or Space", "Shreds, then undoes"]], needs: ["motion"],
  },
  {
    slug: "patch-cable", group: "Enter", name: "Patch cable", summary: "Connect a service by plugging it in.",
    why: "A cable shows what is connected to what, which a row of switches cannot. The middle of the cable lags behind the plug, so it has weight. Drop it near a socket and it lines up before going in. Pressing a socket does the same.",
    use: `<PatchCable\n  label="Calendar source"\n  source="Your app"\n  sockets={[\n    { id: "mail", label: "Mail" },\n    { id: "chat", label: "Chat" },\n  ]}\n  value={connected}\n  onValueChange={setConnected}\n/>`,
    props: [["source", "ReactNode", "Where the cable starts"], ["sockets", "{ id, label, icon? }[]", "Up to three places"], ["value", "string | null", "The connected socket"], ["onValueChange", "(value: string | null) => void", "Runs on connect and disconnect"]],
    keys: [["Tab", "Moves between sockets"], ["Enter or Space", "Connects or disconnects"]], needs: ["motion"],
  },
  {
    slug: "slinky-pager", group: "Browse", name: "Slinky pager", summary: "A spring that walks over to the page you choose.",
    why: "The top ring leaves first and lands at the bottom, so the coil turns over with every step. Further pages get a higher arc. The page changes at once. The spring only shows where you came from.",
    use: `<SlinkyPager count={6} page={page} onPageChange={setPage} />`,
    props: [["count", "number", "How many pages"], ["page", "number", "Current page, from 1"], ["onPageChange", "(page: number) => void", "Runs when a page is chosen"], ["label", "string", "Names the navigation. Default Pages"]],
    keys: [["Tab", "Moves between pages"], ["Enter or Space", "Goes there"]], needs: ["motion"],
  },
  {
    slug: "cassette", group: "Browse", name: "Cassette", summary: "An audio player whose tape moves from reel to reel.",
    why: "The amount of tape on each reel is the progress bar. The smaller reel turns faster because the same length of tape passes both, as in a real cassette. Drag the position and the reels spin to catch up.",
    use: `<Cassette src="/audio/demo.mp3" title="Slow morning" note="Side A" />`,
    props: [["src", "string | () => string | Promise<string>", "A file, or a function that makes one on first play"], ["title", "string", "Written on the label"], ["note", "string", "Second line on the label"]],
    keys: [["Space", "Plays and pauses"], ["Arrow keys on the bar", "Move through the recording"]], needs: ["motion"],
  },
  {
    slug: "typewriter", group: "Enter", name: "Typewriter", summary: "The paper moves and the typing point stays put.",
    why: "Your eyes never have to follow the text, because the next letter always lands in the same spot. Every letter prints a little unevenly. Enter returns the carriage and feeds the line. It is a real text input, so phones and paste both work.",
    use: `<Typewriter label="Quick note" onLine={(line) => addNote(line)} />`,
    props: [["label", "string", "Names the field"], ["onLine", "(line: string) => void", "Runs on Enter"], ["maxLength", "number", "Characters per line. Default 20"], ["placeholder", "string", "Shown on an empty page"], ["defaultLines", "string[]", "Already typed at the start"]],
    keys: [["Typing", "Moves the carriage"], ["Enter", "Finishes the line"]], needs: ["motion"],
  },
  {
    slug: "rolodex", group: "Browse", name: "Rolodex", summary: "Cards on a spindle that fall forward as you flip.",
    why: "The next cards stay in view as a fan of tabs, so you can see how much is left and jump by eye. Drag down to flip several at once. The speed of the drag decides how far it goes.",
    use: `<Rolodex\n  label="People"\n  items={people.map((p) => ({\n    id: p.id,\n    tab: p.name[0],\n    content: <Person {...p} />,\n  }))}\n/>`,
    props: [["items", "{ id, tab, content }[]", "One card each"], ["label", "string", "Names the group"], ["defaultIndex", "number", "Card shown first. Default 0"], ["onIndexChange", "(index: number) => void", "Runs when the front card changes"]],
    keys: [["Up and Down", "Previous and next card"], ["Home and End", "First and last card"]], needs: ["motion"],
  },
  {
    slug: "combo-lock", group: "Enter", name: "Combo lock", summary: "A short code on number wheels. The right one springs open.",
    why: "A wrong code rattles the shackle, which reads as “no” before the message does. Wheels can be dragged, stepped with the arrow keys or typed into. Typing a digit moves on to the next wheel.",
    use: `<ComboLock onTry={(code) => checkCode(code)} />`,
    props: [["onTry", "(code: string) => boolean | Promise<boolean>", "Return true to open"], ["onLock", "() => void", "Runs when it is locked again"], ["length", "number", "How many wheels. Default 4"], ["wrongLabel", "string", "Shown after a wrong code"]],
    keys: [["0 to 9", "Sets the wheel and moves on"], ["Up and Down", "One digit"], ["Tab", "Next wheel"]], needs: ["motion"],
  },
  {
    slug: "abacus", group: "Enter", name: "Abacus", summary: "Set a number with beads, on a real soroban.",
    why: "The bead above the bar is worth five and those below are worth one. Carrying over happens where you can see it: going from 9 to 10 clears one rod and moves a bead on the next. Each rod also takes digits from the keyboard.",
    use: `<Abacus value={amount} onValueChange={setAmount} rods={3} />`,
    props: [["value", "number", "The number shown"], ["onValueChange", "(value: number) => void", "Runs on every bead"], ["rods", "number", "3 counts to 999. Default 3"], ["label", "string", "Names the group. Default Amount"]],
    keys: [["Up and Down", "One more or less on that rod"], ["0 to 9", "Sets the rod"], ["Tab", "Next rod"]], needs: ["motion"],
  },
  {
    slug: "blinds", group: "Reveal", name: "Blinds", summary: "Drag sideways and the slats tilt open.",
    why: "Every slat has its own spring, and lower slats are a little softer. A quick change runs down the window like the real thing. Stop halfway and you get half the view, which makes it a good cover for spoilers.",
    use: `<Blinds label="Show the picture">\n  <img src="/view.jpg" alt="Harbour at dusk" />\n</Blinds>`,
    props: [["children", "ReactNode", "The view behind"], ["label", "string", "Names the slider"], ["value, onValueChange", "number", "0 closed, 1 open. Optional"], ["slats", "number", "Default 12"]],
    keys: [["Arrow keys", "Tilt a little"], ["Home and End", "Closed and open"]], needs: ["motion"],
  },
  {
    slug: "door-sign", group: "Act", name: "Door sign", summary: "An open or closed switch hanging from a nail.",
    why: "Both states are spelled out on the sign, so nobody has to guess what “on” means. A press turns it over and leaves it swinging. Push it with the pointer and it swings without changing, because only a press should.",
    use: `<DoorSign\n  checked={isOpen}\n  onCheckedChange={setIsOpen}\n  label="Taking orders"\n/>`,
    props: [["checked, onCheckedChange", "boolean", "Controlled state"], ["label", "string", "What the switch controls"], ["on, off", "string", "Words on each side. Default Open and Closed"]],
    keys: [["Enter or Space", "Turns the sign over"]], needs: ["motion"],
  },
  {
    slug: "pull-cord", group: "Act", name: "Pull cord", summary: "A lamp you switch by its cord.",
    why: "The cord gives freely at first and then runs out, so your hand feels where the click is. The light changes when you let go. The middle of the cord follows late, and that delay is all it takes to look like string.",
    use: `<PullCord checked={on} onCheckedChange={setOn} label="Reading mode">\n  <p>Good evening</p>\n</PullCord>`,
    props: [["checked, onCheckedChange", "boolean", "Controlled state"], ["label", "string", "What the cord controls"], ["children", "ReactNode", "What the lamp lights"]],
    keys: [["Enter or Space", "Pulls the cord"]], needs: ["motion"],
  },
  {
    slug: "matchbox", group: "Reveal", name: "Matchbox", summary: "A drawer that slides out of its sleeve.",
    why: "Closed, it takes the space of one card. Open, the contents come from inside it, so there is no doubt what they belong to. The pair stays centred while it opens. Press it, or pull the drawer.",
    use: `<Matchbox label="Tools" cover={<b>Tools</b>}>\n  <ToolButtons />\n</Matchbox>`,
    props: [["cover", "ReactNode", "Printed on the sleeve"], ["children", "ReactNode", "What the drawer holds"], ["label", "string", "Names the button"], ["defaultOpen", "boolean", "Default false"], ["onOpenChange", "(open: boolean) => void", "Runs on every change"]],
    keys: [["Enter or Space", "Opens and closes"], ["Tab", "Moves into the open drawer"]], needs: ["motion"],
  },
  {
    slug: "pop-up-card", group: "Reveal", name: "Pop-up card", summary: "A greeting card whose paper pieces stand up.",
    why: "Every piece is hinged to the floor and stays parallel to the back, which is how paper engineers build them. Nothing is faded in. It folds flat because it really would. Use it for a thank you, not for a settings page.",
    use: `<PopUpCard\n  label="Birthday card"\n  cover={<h3>For you</h3>}\n  back={<h3>Happy birthday</h3>}\n  layers={[{ id: "cake", at: 0.5, content: <Cake /> }]}\n/>`,
    props: [["cover", "ReactNode", "The front, seen while closed"], ["back", "ReactNode", "The inside wall"], ["layers", "{ id, at, content }[]", "Pieces that stand up. at goes from 0, back, to 1, front"], ["defaultOpen", "boolean", "Default false"]],
    keys: [["Enter or Space", "Opens and closes"]], needs: ["motion"],
  },
  {
    slug: "domino-steps", group: "Feedback", name: "Domino steps", summary: "Each finished step leans on the next.",
    why: "The gap between fallen and standing shows how far you are without reading a number. Finish the last step and the whole row goes down, which feels better than a full bar. Going back stands them up again.",
    use: `<DominoSteps\n  steps={["Account", "Photo", "Invite", "Plan"]}\n  value={finished}\n/>`,
    props: [["steps", "string[]", "Two to six step names"], ["value", "number", "How many are finished"], ["doneLabel", "string", "Default All done"], ["label", "string", "Names the progress bar"]],
    keys: [], needs: ["motion"],
  },
  {
    slug: "rubber-stamp", group: "Act", name: "Rubber stamp", summary: "Approval that leaves an ink mark.",
    why: "The mark appears at the moment of contact, and the page gives a little under the press. Each impression lands at a slightly different angle with worn ink, so two approvals never look copied. It can be taken back.",
    use: `<RubberStamp\n  mark="Approved"\n  note="28 Dec 2026"\n  onChange={setApproved}\n>\n  <Invoice />\n</RubberStamp>`,
    props: [["children", "ReactNode", "The document"], ["mark, note", "string", "Words in the ink"], ["action, undoAction", "string", "Words on the button"], ["onChange", "(stamped: boolean) => void", "Runs on contact and on undo"]],
    keys: [["Enter or Space", "Stamps, then takes it back"]], needs: ["motion"],
  },
  {
    slug: "wind-timer", group: "Enter", name: "Wind timer", summary: "Turn the dial, let go, and it ticks back to zero.",
    why: "Setting and starting are one gesture, as on a kitchen timer. The dial jumps once a second instead of gliding, so it reads as ticking. Time is measured against the clock, so a sleeping tab still ends on time.",
    use: `<WindTimer defaultValue={25} onDone={() => notify("Break")} />`,
    props: [["unit", `"minute" | "second"`, "What one mark is worth. Default minute"], ["defaultValue", "number", "Marks set at the start"], ["onDone", "() => void", "Runs at zero"], ["label", "string", "Names the dial. Default Timer"]],
    keys: [["Arrow keys", "One mark"], ["Page Up and Page Down", "Five marks"], ["Home", "Back to zero"]], needs: ["motion"],
  },
  {
    slug: "slide-reel", group: "Browse", name: "Slide reel", summary: "A carousel on a wheel that clicks into place.",
    why: "The slides on either side show there is more in both directions. Going past the last one simply keeps turning, so there is no long rewind to the first. Drag the wheel, or use the buttons.",
    use: `<SlideReel\n  label="Trip photos"\n  slides={photos.map((p) => ({\n    id: p.id,\n    label: p.place,\n    content: <img src={p.src} alt="" />,\n  }))}\n/>`,
    props: [["slides", "{ id, label, content }[]", "Six to nine work best"], ["label", "string", "Names the carousel"], ["onIndexChange", "(index: number) => void", "Runs when the slide changes"]],
    keys: [["Left and Right", "Previous and next slide"]], needs: ["motion"],
  },
  {
    slug: "balance-scale", group: "Feedback", name: "Balance scale", summary: "Two amounts, compared by weight.",
    why: "Which side is ahead is visible from across the room. The tilt follows the share, not the difference, so a lead of two matters more at three votes than at three hundred. The pans swing for a moment after each weight.",
    use: `<BalanceScale\n  label="Tabs or spaces?"\n  left={{ label: "Tabs", value: tabs }}\n  right={{ label: "Spaces", value: spaces }}\n  onAdd={(side) => vote(side)}\n/>`,
    props: [["left, right", "{ label, value }", "The two sides"], ["onAdd", `(side: "left" | "right") => void`, "Runs when someone adds to a side"], ["label", "string", "The question"]],
    keys: [["Tab", "Moves between sides"], ["Enter or Space", "Adds one"]], needs: ["motion"],
  },
  {
    slug: "loupe", group: "Reveal", name: "Loupe", summary: "A magnifier that rests on real content.",
    why: "It enlarges the elements themselves and not a picture of them, so text and icons stay sharp at any zoom. The glass follows the pointer on a short spring, and the frame takes the same corners as the rest of your interface.",
    use: `<Loupe zoom={2.5}>\n  <ContactSheet />\n</Loupe>`,
    props: [["children", "ReactNode", "Shown twice, so keep it free of ids"], ["zoom", "number", "Default 2.5"], ["size", "number", "Width of the glass in pixels. Default 132"], ["label", "string", "Tells screen readers what it is"]],
    keys: [["Arrow keys", "Move the glass"], ["Shift and arrow keys", "Move it further"]], needs: ["motion"],
  },
  {
    slug: "hourglass", group: "Feedback", name: "Hourglass", summary: "A wait you can see, and a button that comes back.",
    why: "“Send again in 12 s” is easier to accept when you can see it running out. The sand level is worked out from the shape of the glass, so it drops fast near the neck. Pressing the button turns the glass and starts the wait again.",
    use: `<Hourglass\n  seconds={30}\n  action="Send a new code"\n  waiting={(left) => \`New code in \${left} s\`}\n  onRetry={sendCode}\n/>`,
    props: [["seconds", "number", "How long to wait. Default 20"], ["action", "string", "The button, once it is ready"], ["waiting", "(left: number) => string", "The button while waiting"], ["onRetry", "() => void", "Runs when it is pressed"]],
    keys: [["Enter or Space", "Tries again once the sand has run out"]], needs: ["motion"],
  },
  {
    slug: "day-pad", group: "Enter", name: "Day pad", summary: "One day per page. Tomorrow means tearing it off.",
    why: "Forward tears the page away and back returns it, so the direction of time is never in doubt. The new date is in place before the old page has fallen, and quick presses do not queue.",
    use: `<DayPad value={day} onValueChange={setDay} />`,
    props: [["value, onValueChange", "Date", "The day shown"], ["min, max", "Date", "Optional limits"], ["locale", "string", "Language of the day and month. Default en"]],
    keys: [["Left and Right", "One day"], ["Up and Down", "One week"]], needs: ["motion"],
  },
  {
    slug: "metronome", group: "Enter", name: "Metronome", summary: "Slide the weight to set the tempo.",
    why: "The control and the display are the same thing: a high weight swings slowly and a low one swings fast. The arm settles while you move the weight, then picks up again. It ticks only after someone presses Start.",
    use: `<Metronome value={tempo} onValueChange={setTempo} />`,
    props: [["value, onValueChange", "number", "Beats a minute, 40 to 208"], ["sound", "boolean", "Ticks out loud. Default true"], ["defaultPlaying", "boolean", "Default false"], ["label", "string", "Names the slider. Default Tempo"]],
    keys: [["Arrow keys", "One beat faster or slower"], ["Page Up and Page Down", "Larger steps"]], needs: ["motion"],
  },
  {
    slug: "punch-card", group: "Feedback", name: "Punch card", summary: "Counts towards a reward with real holes.",
    why: "The holes go through the card, so whatever is behind it shows. A small disc falls out each time, which makes a plain counter worth pressing. When it is full, using the reward brings in a fresh card.",
    use: `<PunchCard\n  title="Coffee club"\n  reward="Your next coffee is free"\n  value={count}\n  onValueChange={setCount}\n/>`,
    props: [["value, onValueChange", "number", "Holes so far"], ["total", "number", "Default 10"], ["title, reward", "string", "What it is and what you get"], ["action, claimAction", "string", "Words on the button"]],
    keys: [["Enter or Space", "Punches a hole, or uses the reward"]], needs: ["motion"],
  },
  {
    slug: "hold-button", group: "Act", name: "Hold button", summary: "Confirms by holding, for actions that are hard to undo.",
    why: "A dialog asks people to read. A hold asks them to mean it. The fill shows how long is left, and letting go early drains it without doing anything. Screen readers cannot hold, so a plain click asks for a second click instead.",
    use: `<HoldButton onConfirm={deleteProject} doneLabel="Deleted">\n  Hold to delete\n</HoldButton>`,
    props: [["onConfirm", "() => void", "Runs once the hold completes"], ["holdFor", "number", "Milliseconds to hold. Default 900"], ["doneLabel", "ReactNode", "Shown after confirming"], ["askLabel", "ReactNode", "Shown when a screen reader clicks once"], ["disabled", "boolean", "Stops all input"]],
    keys: [["Hold Space or Enter", "Fills the button"], ["Release early", "Cancels"]], needs: ["motion"],
  },
  {
    slug: "morph-tabs", group: "Browse", name: "Morph tabs", summary: "The pill stretches towards the tab you choose.",
    why: "The leading edge moves on a stiff spring and the trailing edge on a loose one, so the pill points in the direction of travel. The dark label is a clipped copy, which keeps every letter crisp while the edge passes over it.",
    use: `<MorphTabs\n  tabs={[\n    { value: "day", label: "Day", content: <Day /> },\n    { value: "week", label: "Week", content: <Week /> },\n  ]}\n/>`,
    props: [["tabs", "MorphTab[]", "value, label and optional content"], ["defaultValue", "string", "First tab when left out"], ["onValueChange", "(value: string) => void", "Runs on every change"], ["label", "string", "Names the group for screen readers"]],
    keys: [["Left and Right", "Moves between tabs"], ["Home and End", "First and last tab"]], needs: ["motion", "@base-ui/react"],
  },
  {
    slug: "number-roll", group: "Feedback", name: "Number roll", summary: "Each digit is a wheel that turns the way the number moved.",
    why: "Going from 9 to 10 rolls forward, and 10 to 9 rolls back, so the direction of change is visible before the digits are read. Places are counted from the right, so growing from 999 to 1,000 adds a wheel instead of rebuilding the number.",
    use: `<NumberRoll\n  value={total}\n  format={{ style: "currency", currency: "PHP" }}\n/>`,
    props: [["value", "number", "The number to show"], ["format", "Intl.NumberFormatOptions", "Currency, decimals, units"], ["locale", "string", "Default en"]],
    keys: [], needs: ["motion"],
  },
  {
    slug: "toast-stack", group: "Feedback", name: "Toast stack", summary: "Messages stack up, spread on hover and swipe away.",
    why: "Older messages stay visible as edges, so people know how many are waiting. Hovering or focusing spreads them and pauses their timers. Quick bursts never queue up behind an animation.",
    use: `// once, near the root\n<ToastStack />\n\n// anywhere\ntoast({ title: "Link copied" })`,
    props: [["limit", "number", "How many stay visible. Default 3"], ["toast()", "{ title, description?, timeout? }", "Adds a message from anywhere"]],
    keys: [["F6", "Moves focus to the messages"], ["Tab", "Reaches Dismiss"]], needs: ["@base-ui/react"],
  },
  {
    slug: "sheet", group: "Reveal", name: "Sheet", summary: "Follows your finger and keeps its speed when you let go.",
    why: "A flick closes it even over a short distance, because speed counts as much as position. The closing time comes from how hard you flicked. The backdrop fades with the drag, so it is clear what letting go will do.",
    use: `<Sheet\n  trigger={<button>Filters</button>}\n  title="Filters"\n>\n  <FilterForm />\n</Sheet>`,
    props: [["trigger", "ReactElement", "The button that opens it"], ["title", "string", "Heading, also read by screen readers"], ["description", "string", "Optional second line"], ["open, onOpenChange", "controlled state", "For opening it from code"]],
    keys: [["Escape", "Closes and returns focus"]], needs: ["@base-ui/react"],
  },
  {
    slug: "dock", group: "Browse", name: "Dock", summary: "Icons grow as the pointer comes near.",
    why: "The size follows a smooth curve with no corners, so nothing jumps as the pointer passes from one icon to the next. Tab has the same effect from the keyboard. Touch leaves the row still, because there is no pointer to follow.",
    use: `<Dock\n  items={[\n    { label: "Home", icon: <HomeIcon />, onSelect: goHome },\n  ]}\n/>`,
    props: [["items", "DockItem[]", "label, icon, onSelect and optional active"], ["label", "string", "Names the toolbar"]],
    keys: [["Tab", "Moves along and enlarges"], ["Enter or Space", "Selects"]], needs: ["motion"],
  },
  {
    slug: "copy-button", group: "Act", name: "Copy button", summary: "Says when it copied, and says when it could not.",
    why: "The tick is drawn rather than swapped in, and the button's width follows its word. Browsers can refuse clipboard access, so there is a third state for that instead of a false “Copied”.",
    use: `<CopyButton text="npm install motion" />`,
    props: [["text", "string", "What to copy"]],
    keys: [["Enter or Space", "Copies"]], needs: ["motion"],
  },
  {
    slug: "expanding-cards", group: "Reveal", name: "Expanding cards", summary: "The card you press becomes the panel you read.",
    why: "Nothing new appears, so nobody has to work out where the panel came from. Closing sends it back to its place in the list. It is a real dialog, so focus stays inside until it closes.",
    use: `<ExpandingCards\n  cards={[\n    { id: "a", title: "Pro plan", summary: "₱900 a month", body: <Plan /> },\n  ]}\n/>`,
    props: [["cards", "ExpandingCard[]", "id, title, summary, body and optional media"], ["className", "string", "Layout of the list"]],
    keys: [["Enter", "Opens"], ["Escape", "Closes and returns focus"]], needs: ["motion", "@base-ui/react"],
  },
  {
    slug: "command-menu", group: "Browse", name: "Command menu", summary: "Opens at once, and glides only for the arrow keys.",
    why: "People open this many times a day, so there is no entrance to sit through. The highlight sticks to the pointer without delay and slides only when the arrow keys move it, where the slide shows which way it went.",
    use: `<CommandMenu\n  open={open}\n  onOpenChange={setOpen}\n  items={[\n    { id: "new", group: "Files", label: "New file", onSelect: create },\n  ]}\n/>`,
    props: [["items", "CommandItem[]", "id, label, group, onSelect, optional icon and keywords"], ["open, onOpenChange", "controlled state", "You own when it opens"], ["placeholder", "string", "Label of the search field"], ["shortcut", "boolean", "Listens for Ctrl K and Command K. Default true"]],
    keys: [["Ctrl K or Command K", "Opens and closes"], ["Up and Down", "Moves the highlight"], ["Enter", "Runs the command"]], needs: ["motion", "@base-ui/react"],
  },
  {
    slug: "line-reveal", group: "Reveal", name: "Line reveal", summary: "Text rises line by line, wherever the lines break.",
    why: "Lines are measured after layout, so the effect is right at every width. The text is ordinary readable text until the moment it plays. It plays once, and never if someone prefers less motion.",
    use: `<LineReveal as="h2">\n  Good motion explains what changed.\n</LineReveal>`,
    props: [["children", "string", "Plain text"], ["as", "ElementType", "Default p"], ["stagger", "number", "Milliseconds between lines. Default 90"], ["duration", "number", "Milliseconds per line. Default 850"]],
    keys: [], needs: [],
  },
  {
    slug: "detent-range", group: "Enter", name: "Detent range", summary: "A slider that settles on the values people want.",
    why: "Dragging near a marked value holds on to it, the way a good dial clicks. Arrow keys skip the snapping, so every value stays reachable. Underneath is a normal range input, so touch and screen readers need nothing extra.",
    use: `<DetentRange\n  label="Zoom"\n  value={zoom}\n  onValueChange={setZoom}\n  min={50}\n  max={200}\n  detents={[100, 150]}\n/>`,
    props: [["value, onValueChange", "number", "Controlled value"], ["label", "string", "Names the slider"], ["min, max, step", "number", "Default 0, 100 and 1"], ["detents", "number[]", "Values that hold on"], ["pull", "number", "Snap distance as a share of the range. Default 0.025"]],
    keys: [["Arrow keys", "One step"], ["Page Up and Page Down", "Larger steps"], ["Home and End", "Lowest and highest"]], needs: ["motion"],
  },
  {
    slug: "skeleton-swap", group: "Feedback", name: "Skeleton swap", summary: "Holds the space, then lets the content take over.",
    why: "If loading takes under 120 milliseconds no skeleton appears at all, because a flash feels slower than a blank. The skeleton and the content share one cell, so nothing moves when the swap happens.",
    use: `<SkeletonSwap\n  loading={isLoading}\n  skeleton={<Bone className="h-6 w-40" />}\n>\n  <h2>{project.name}</h2>\n</SkeletonSwap>`,
    props: [["loading", "boolean", "Swaps when it turns false"], ["skeleton", "ReactNode", "Built from Bone, sized like the content"], ["delay", "number", "Milliseconds before the skeleton shows. Default 120"]],
    keys: [], needs: ["motion"],
  },
]
