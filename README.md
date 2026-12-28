# Shipcons

Icons, type and motion that share one shape. Free and open source.

- **Icons**: 125, in Duo, Cut and Line, each drawn sharp, soft and round, each with its own motion.
- **Type**: Shipcons Display, drawn from zero, and Shipcons Text, adapted from Allo. Both have a roundness axis.
- **Motion**: 39 React components you copy into your project.
- **Skills**: Draw, Motion and Review, for coding agents.

| Folder | What it holds |
| --- | --- |
| `packages/geometry` | The engine. Turns points into outlines at any roundness. |
| `packages/icons` | Icon drawings and the `@shipcons/react` package |
| `packages/font` | Both typefaces and their build scripts |
| `skills` | The three agent skills |
| `apps/web` | The site, the shadcn registry and the motion components |

## Work on it

Node 24 and pnpm 11.

```bash
pnpm install
pnpm dev
```

After changing a drawing, a font or a motion component run `pnpm generate`. It needs the Python setup in [packages/font](packages/font/README.md).

## Licence

Code, icons and skills: [MIT](LICENSE). Typefaces: [SIL Open Font License 1.1](packages/font/OFL.txt), which credits Josh Puckett and the Inter Project Authors.
