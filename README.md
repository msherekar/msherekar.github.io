# msherekar.github.io

Personal site for Mukul Sherekar — protein biochemistry and machine learning.
Built with [Astro](https://astro.build), deployed to GitHub Pages.

See [CONTENT-TODO.md](CONTENT-TODO.md) for what still needs your input.

## Running it

```bash
npm install
npm run dev
```

| Command | Does |
|---|---|
| `npm run dev` | Dev server at http://localhost:4321 |
| `npm run build` | Static build into `dist/` |
| `npm run preview` | Serve the built output |
| `npm run check` | Type-check and validate content schemas |

## Editing content

Nothing on this site is edited as HTML. Content lives in two places:

**Structured data** — `src/data/*.json`

- `publications.json` — papers
- `structures.json` — PDB depositions
- `positions.json` — jobs
- `education.json` — degrees

**Markdown** — `src/content/`

- `projects/*.md` — one file per project; frontmatter plus a body writeup
- `writing/*.md` — posts; `draft: true` keeps one out of the build

Both are validated by Zod schemas in `src/content.config.ts`. A missing or
mistyped field fails the build with a message pointing at the file, rather than
publishing something broken.

### The `axis` field

Every project has `axis: 0–100`, placing it on a single wet-lab-to-computation
scale. `0` is entirely at a bench, `100` entirely at a keyboard. `/work` sorts
and filters on it, and it drives the `AxisMeter` component. It is the one piece
of metadata doing real editorial work — keep it honest.

## The structure render

The home page renders a Cα trace of **PDB 6CU2**, the R2-type pyocin tail fiber,
from the biological trimer assembly.

Coordinates are precomputed into `src/data/structure-trace.json` (16 kB) by
`scripts/extract-trace.mjs`, which parses the PDB assembly, orients the molecule
by principal-axis analysis so the fibre stands upright, and records per-residue
secondary structure. Committing that output means the build has no PDB parsing
step, no network dependency, and no 3D library — the whole home page is 25 kB
gzipped.

The chain runs N-terminus at the top to C-terminus at the bottom (Pearson r of
residue index against the long axis is −0.96), so the vertical blue→red gradient
is describing the molecule's real architecture rather than decorating it. The
same five stops are the site's entire accent palette.

Rendering happens twice from one source of truth in `src/lib/structure.ts`:

- **Build time** → an inline SVG in the HTML. This is what you get with
  JavaScript off or `prefers-reduced-motion: reduce` set.
- **Runtime** → a canvas that rotates it, with depth sorting so the three
  protomers overlap correctly, and stroke weight varying by secondary structure.

To feature a different structure, put the assembly PDB in `scratch/` and rerun:

```bash
npm run trace
```

## Regenerating the social image

`public/og.png` and the favicons are generated from the same trace data:

```bash
node scripts/generate-og.mjs
```

## Deploying

`.github/workflows/deploy.yml` builds and publishes on every push to `main`.

**One-time setup:** in the repo's Settings → Pages, set **Source** to
**GitHub Actions**. Without that, Pages keeps serving the old branch contents and
the workflow's deploy step fails.
