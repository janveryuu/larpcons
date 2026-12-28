# The Shipcons site

Next.js 16, Tailwind 4, Base UI and Motion.

```bash
pnpm dev             # http://localhost:3000
pnpm prepare:data    # after changing icons, fonts or motion components
pnpm check           # interaction tests, needs a running site and Microsoft Edge
pnpm shoot out.png /icons 390 dark full
```

| Variable | For |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | The public address. Install commands print it. |
| `NEXT_PUBLIC_REPO` | `owner/name` on GitHub. The skills command prints it. |

`lib/generated`, `public/data` and the fonts are built files. They are in git so the site can deploy without Python.
