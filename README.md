# Larpcons

Icons, fonts and motion that share one shape. Free and open source.

![Larpcons](apps/web/app/opengraph-image.png)

- **Icons**: 125, in Solid, Glass, Cut and Line, each drawn sharp, soft and round, each with its own motion.
- **Fonts**: Larpcons Display, drawn from zero, and Larpcons Text, adapted from Allo. Both have a roundness axis.
- **Motion**: 41 React components you copy into your project.
- **Skills**: Draw, Motion and Review, for coding agents.

```bash
npx skills add janveryuu/larpcons
```

The npm package and the public site are not live yet. For now, run the site on your machine and copy or install from there.

| Folder | What it holds |
| --- | --- |
| `packages/geometry` | The engine. Turns points into outlines at any roundness. |
| `packages/icons` | Icon drawings and the `@larpcons/react` package |
| `packages/font` | Both typefaces and their build scripts |
| `skills` | The three agent skills |
| `apps/web` | The site, the shadcn registry and the motion components |

## Work on it

Node 24 and pnpm 11.

```bash
git clone https://github.com/janveryuu/larpcons.git
cd larpcons
pnpm install
pnpm dev      # http://localhost:3000
```

After changing a drawing, a font or a motion component run `pnpm generate`. It needs the Python setup in [packages/font](packages/font/README.md).

## Licence

Code, icons and skills: [MIT](LICENSE). Typefaces: [SIL Open Font License 1.1](packages/font/OFL.txt), which credits Josh Puckett and the Inter Project Authors.
