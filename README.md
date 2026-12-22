# Our Family Tree

The site at [family.beckify.com](https://family.beckify.com). GitHub Pages serves it straight from `main`. There is no build step.

**Agents: read [AGENTS.md](AGENTS.md) first.** It has the rules on privacy, ratings and merging, and it wins if this page disagrees. Before editing, also read the [current website handoff](docs/WEBSITE_STATUS.md) and check open pull requests so Claude, Muse and ChatGPT don't overwrite each other's work.

## What is here

| Path | What it is |
|---|---|
| `index.html` | The page text and all the family data (`PEOPLE`, `LINE_OF`, `LINES`, `RECORDS`) |
| `assets/site.css`, `assets/site.js` | Styles and script |
| `assets/` | Pictures, films and fonts. `assets/records/` has the census images |
| `research/` | Research reports; `people.json`, everyone found, including those not on the site; and `family-tree.ged` for other family-tree programs |
| `tools/` | Small Node scripts. No packages to install |

Picture names say what they are:

- `scene-…` is a rendering, not a photograph
- `doc-…` is a scan of an original document
- `img-…` is a historical picture

## Editing the family data

Each person is one line in the `PEOPLE` object in `index.html`.

| Field | Meaning |
|---|---|
| `sources` | Where the facts come from, how sure they are, and any conflicts, separated by ` · ` |
| `born`, `died` | Free text, such as `About 1663` or `May 8, 1720, in Dreisen, Germany`. `null` if unknown |
| `short` | The one-line summary, such as `1784 – 1862` |
| `parents`, `spouses`, `children` | IDs of other people |

To add someone:

1. Add their line to `PEOPLE`.
2. Link both ways: a parent lists the child, and the child lists the parent.
3. Add their ID to the line labels further down, and to the right group in `LINES`.
4. Make the same change in `research/people.json`.
5. Run `node tools/export_gedcom.js` to refresh `research/family-tree.ged`.

## Rules for facts

- **Confirmed**: read in the original record or a register copy.
- **Probable**: published genealogy, or several sources that agree.
- **Possible**: a lead only. It goes in a source note, never in the tree as a relative.
- A matching name alone is only *possible*.
- Keep conflicts on the card. Do not quietly pick a side.
- Living people show a birth year only.

## Tools

- `tools/export_gedcom.js` writes `research/family-tree.ged` from `index.html`.
- `tools/check_site.js` compares `index.html` with `research/people.json`. Run `node tools/check_site.js index.html research/people.json`.
