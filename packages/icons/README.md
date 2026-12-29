# @larpcons/react

125 animated icons for React in four styles. No dependencies.

```bash
npm install @larpcons/react
```

Not on npm yet. Until the first release, build it from the [repository](https://github.com/janveryuu/larpcons) or copy single icons from the site.

```tsx
import { BellIcon } from "@larpcons/react"

<BellIcon size={20} variant="line" motion="mount" title="Notifications" />
```

| Prop | Values | Default |
| --- | --- | --- |
| `size` | number or CSS length | `24` |
| `variant` | `solid`, `glass`, `cut`, `line` | `solid` |
| `motion` | `hover`, `mount`, `none` | `hover` |
| `title` | text for screen readers | hidden from them |

Every other SVG attribute works too. Colour follows the text colour.

- An icon plays once when it, or the button, link or label around it, is hovered or focused. Mark your own element with `data-icon-trigger`.
- It stays still for people who ask their system for less motion.
- `@larpcons/react/static` has the same icons with no motion and no client code.
- SVG files: `@larpcons/react/svg/{sharp,soft,round}/{solid,glass,cut,line}/bell.svg`.

MIT licence.
