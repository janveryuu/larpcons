import { arrowIcons } from "./defs/arrows.ts"
import { communicationIcons } from "./defs/communication.ts"
import { developmentIcons } from "./defs/development.ts"
import { everydayIcons } from "./defs/everyday.ts"
import { fileIcons } from "./defs/files.ts"
import { interfaceIcons } from "./defs/interface.ts"
import { mediaIcons } from "./defs/media.ts"
import { peopleIcons } from "./defs/people.ts"
import type { IconDef } from "./define.ts"

export const icons: IconDef[] = [
  ...interfaceIcons, ...developmentIcons, ...communicationIcons, ...fileIcons,
  ...mediaIcons, ...peopleIcons, ...everydayIcons, ...arrowIcons,
]
