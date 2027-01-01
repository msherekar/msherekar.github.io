# Content to verify and fill in

Everything factual on the site was pulled from a verifiable source — PubMed, the
RCSB PDB API, your GitHub READMEs, or your résumé PDF. The items below are the
ones I **inferred** or left for you, and they are the only places the site could
currently be wrong.

## Must verify — I inferred these

**Employment dates and titles** in `src/data/positions.json`.

Your résumé only covers X10e (04/25–present) and the FDA ORISE fellowship
(07/24–12/24). The two research roles were reconstructed from where your papers
were published, so the *institutions* are solid but the *dates and job titles*
are my best guess:

| Entry | What I wrote | Basis |
|---|---|---|
| `frederick-national-lab` | Protein Biochemist, 2018–2024 | NF1 paper (2020) and Vibrio paper (2024) both come from FNLCR / NCI RAS Initiative |
| `texas-am-sacchettini` | Research Associate, 2010–2018 | MBiotech from Texas A&M in 2010; AccD6 deposited 2012, pyocin deposited 2018 |

Fix the dates, the titles, and the `orgNote` fields to match reality.

**Your role on PyFlame** — `src/content/projects/pyflame.md`. The README credits
OA Quantum Labs and names Danny Wall as CTO. I described it as a collaboration;
say precisely what you built.

**Contact email** — `src/site.ts` uses `mukulsherekar@gmail.com`, taken from your
résumé. Confirm that is the address you want public.

**Google Scholar URL** — `src/site.ts` now uses the profile link from your résumé
PDF. Confirm it opens your profile.

## Skills claims I deliberately dropped

The old site listed **Cryo-EM, SPR/ITC, JAX, TensorFlow, RFDiffusion, and
Molecular Dynamics**. I did not carry these over, because I could not verify any
of them and an interviewer will probe every one. X-ray crystallography is on the
site because four PDB depositions prove it.

Add any of them back where you can point at something — a project, a paper, a
repo. `src/content/projects/*.md` frontmatter `stack` is the right place.

## Writeups you said you would supply

Each of these has a working page that still needs material (kept here, not in the
page files, so notes never show up in page source):

- `nf1-oligomeric-state.md` — the Kd and concentration range; ideally one figure
- `car-t-activity-prediction.md` — the model-size vs Spearman curve
- `protein-embeddings-catalysis.md` — which embeddings you compared, and the conclusion
- `hybrid-metabolic-model.md` — current status, validation against measured growth rates
- `gliaent.md` — a screenshot of the interface

## Figures

There are no images anywhere except your portrait. Any real figure — an EM class
average, a SANS envelope, a loss curve, a screenshot — would carry a page much
harder than more prose. Drop files in `src/assets/` and use Astro's `<Image>`
component, as `src/pages/about.astro` does.

## Deliberately removed

- **Medium link** — the old site linked `medium.com/me/stories/public`, which is
  your own logged-in drafts page. For every other visitor it is a login redirect.
  Add your public Medium profile to `socials` in `src/site.ts` if you want it back,
  or publish to `/writing` instead.
- The placeholder post in `src/content/writing/` is `draft: true`, so it does not
  build. Write it or delete the file.

## Adding things later

| To add | Edit |
|---|---|
| A paper | `src/data/publications.json` |
| A structure | `src/data/structures.json` |
| A job | `src/data/positions.json` |
| A degree | `src/data/education.json` |
| A project | new `.md` in `src/content/projects/` |
| A post | new `.md` in `src/content/writing/`, set `draft: false` |

Schemas are enforced in `src/content.config.ts` — a malformed entry fails the
build rather than rendering broken.
