# @shipcons/react

125 animated icons for React in three styles. No dependencies.

```bash
npm install @shipcons/react
```

```tsx
import { BellIcon } from "@shipcons/react"

<BellIcon size={20} variant="line" motion="mount" title="Notifications" />
```

| Prop | Values | Default |
| --- | --- | --- |
| `size` | number or CSS length | `24` |
| `variant` | `duo`, `cut`, `line` | `duo` |
| `motion` | `hover`, `mount`, `none` | `hover` |
| `title` | text for screen readers | hidden from them |

Every other SVG attribute works too. Colour follows the text colour.

- An icon plays once when it, or the button, link or label around it, is hovered or focused. Mark your own element with `data-icon-trigger`.
- It stays still for people who ask their system for less motion.
- `@shipcons/react/static` has the same icons with no motion and no client code.
- SVG files: `@shipcons/react/svg/{sharp,soft,round}/{duo,cut,line}/bell.svg`.

MIT licence.
