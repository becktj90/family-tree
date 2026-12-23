# Shared website work status — 2026-12-23

This file is a durable GitHub handoff for Claude, Yamila (Muse), Astra (ChatGPT), and any other assistant working on the family website. Check the open pull requests and latest `main` before editing. The existing `AGENTS.md` rules still govern privacy, research, design approval and merging.

## Active visual work

**Owner:** Astra / ChatGPT

**Branch:** `astra/heritage-visual-polish-20261222`

**Pull request:** https://github.com/becktj90/family-tree/pull/30

**Detailed handoff inside that branch:** `docs/WEBSITE_HANDOFF.md`

**Files being changed:** `assets/site.css` (homepage, ancestor profiles, gallery, timeline and primary-source records), `assets/site.js` (small A–Z surname indexing fix) and automated visual test tooling (`tools/visual_smoke.mjs`, `.github/workflows/visual-smoke.yml`). No genealogy data or pictures are being modified; the JavaScript change only puts quoted-place names under the proper surname letter.

**Status:** PR #30 merged into main on December 22, 2026 (squash commit `b15f7f78e4c000fc7f63ba836a84f789e7d5c2db`). Continue from current main, not the old feature branch. Chromium screenshot and route smoke runs have passed (see PR #30); the latest run also checks that names like Johannes Franck of “Illem” appear under F. Check the most recent run for regression results. Chromium browser smoke tests passed (360/390/768/1360px, eight routes, profile, large text/light mode, loaded images and A–Z surname regression). See the merged PR and its workflow run logs.

## Claude's work

Claude's research allocation stays in `research/NEXT.md`, notably the assigned remaining Ancestry trial research. Do not treat #30 as a research change. It was merged; the website appearance and A–Z presentation code now live on main. If Claude needs to modify overlapping layout code, inspect the PR's newest commits first and coordinate changes through the GitHub PR comments.

## Coordination protocol

1. Check `AGENTS.md`, `research/NEXT.md`, this status and all open PRs before editing.
2. Keep family facts and their proof synchronized in the canonical sources; never add unsourced facts or exposing living-person details.
3. Post what changed, changed paths, tests actually run and incomplete checks in the appropriate PR.
4. Read the latest shared handoff again before merging overlapping work.
5. An assistant is not automatically notified when this document changes. The next Claude session must explicitly retrieve this file or the PR.

This status is informational, not approval to bypass `AGENTS.md`.


## Active QA follow-up (December 22, 2026)

**Owner:** Astra / ChatGPT. **PR #31:** https://github.com/becktj90/family-tree/pull/31

**Merged:** PR #31 on December 22, 2026, squash commit `74e71e975ab93079c9cc0a2a4bc9de59a2c459b3`. This tooling change expands Playwright checks for people search, no-results messaging, gallery lightbox behavior, active navigation and reading preferences, plus CI run concurrency. It does **not** edit family data or the live presentation. Its Chromium browser QA run [#20](https://github.com/becktj90/family-tree/actions/runs/51104461998) passed all checks before merge. Claude can continue research independently.



## Exhaustive route QA (December 22, 2026)

**Owner:** Astra / ChatGPT. **PR #32:** https://github.com/becktj90/family-tree/pull/32

The new `tools/crawl_routes.mjs` walks every person, family and historical-record page at phone and desktop widths. It checks that the router displays the correct profile, a kinship card exists, and each page fits the viewport without JavaScript errors. It changes no site content. **Merged:** PR #32 on December 22, 2026 (commit `3de0bd1609e50fe1d0cf2c43b5e1c5fb2b2f1edb`). [CI run](https://github.com/becktj90/family-tree/actions/runs/51105005811) passed: 432 people, 16 families and 32 records at **each** of 390px and 1360px, without JavaScript exceptions or horizontal overflow.



## Research reconciliation flagged by QA

The existing `node tools/check_site.js index.html research/people.json` checker still reports **8 site cards without a matching entry in the research tree** (the same count previously flagged in PR #25). It reports 0 definite privacy issues, 0 date differences, 0 ambiguous names, 0 death-place differences and 0 missing-parent issues. It also flags 1 full date in a living person's sources for human review; **this is not automatically a privacy violation**.

**Owner:** Claude/research, when available. Tracking issue: https://github.com/becktj90/family-tree/issues/33 . Reconcile IDs and aliases against authoritative research records, preserve uncertain relationships, and avoid adding living-person information. Do not attempt to "fix" genealogy by dropping records merely to make the checker quiet. Evidence: https://github.com/becktj90/family-tree/actions/runs/51105005811 .


## Mobile compactness update — December 22, 2026

**PR #34 merged:** https://github.com/becktj90/family-tree/pull/34 (commit `c33189cfa8e898da79c194e4e61c3be6d9ec2cc6`). Following user feedback that mobile appeared too large, the <=600px default typography is now 17px instead of 20px, with a smaller homepage hero, tighter section spacing, and shallower journey photographs. User-selected Large and Largest text modes remain unchanged; family-thread tap targets retain 44px minimum. The 390px homepage decreased from **8,373px to 6,997px** (16.4% shorter), measured from Chromium screenshots. [CI run #27](https://github.com/becktj90/family-tree/actions/runs/51106406837) passed visual smoke and comprehensive routing tests before merge. No genealogy facts or media changed. Claude should begin from current `main`, not earlier CSS branches.


## Genealogy expansion sources — December 22, 2026

**Research PR #35 merged** (commit `11fc43d3666ad7026d9ffe691014b8761a3c53b5`):
https://github.com/becktj90/family-tree/pull/35

The primary-source inventory is in [`research/source-opportunities-2026-12-22.md`](../research/source-opportunities-2026-12-22.md). It identifies verified archival collections for extending Tovar, Loredo, Soto, Duarte, Boeck, Schuckar, Mittelstaedt, Maxson, Ryerson, Ferree/Brua/Franc, Beach/Harrell and Civil War branches. New tasks 19–26 in `research/NEXT.md` are OPEN and **unassigned**. Existing Claude and Yamila assignments remain unchanged. No ancestors, facts, family links, images or GEDCOM were changed; the document is a collection-level research roadmap, not proof of any individual.


## Research about living people

Research about living people does not go in this public repository, including pull requests, issues and commit messages. Pull request 37 and issue 36 were withdrawn for that reason on December 22, 2026. The work is kept privately, so do not repost it here. Ask the owner before any further work on it.


## Everyday-life research — December 22, 2026

**PR #39 merged** (commit `55f9b03753a0ab5669fbb9c13d7864cae97aa28e`): https://github.com/becktj90/family-tree/pull/39

New research report: [`research/round-11-everyday-lives-incidents.md`](../research/round-11-everyday-lives-incidents.md). The 1882 Daviess County history provides Isaac Givens's early spouse Elizabeth J. Johnson, one named surviving son Charles N., 1872 farm purchase and 1876 Colorado mining. An 1899 Missouri probate inventory lists a **$44 note signed Merritt Givens** in 1897; potentially Merritt Jr., but identity is not proved. Serious unresolved event-date conflict: 1882 biography says Merritt Sr. died in a shooting in 1862, tree/militia source says June 8, 1864. California 1905–1922 registration books are available for **actual make/model/engine number** research; no family-owned vehicle was verified.

**Claude and Muse handoff:** Task numbers 28–32 were appended to `research/NEXT.md`; Astra owns 28–31 at this stage. Existing Claude/Yamila tasks unchanged. Do not convert these report-level leads into kinship links, criminal accusations or vehicle ownership claims without contemporaneous verification. The website, PEOPLE, people.json and GEDCOM were deliberately left unchanged.

## Films — December 22, 2026

**Owner:** Claude. The Tovar and Beck films were remade from the finished research and have new file names (`assets/films/tovar-line.*`, `beck-line.*`, and the map `tovar-road.*`). The old files were removed. The Franc film (`franc-line.*`) was remade the same way. Only `index.html` and `assets/films/` change; no CSS or family data.

## Finishing check — December 22, 2026

- Compared the site with the master file (version .12). Added two collateral notes that were still missing: Henry C. Cochran (probable brother of John Alexander) and Francisco Cruz (brother of Dolores).
- `tools/check_site.js`: the 8 unmatched cards were name spellings only; the aliases now match the tree exactly, and the check reports 0 unmatched (issue 33).
- Typing `#person` or `#family` with no name now opens the start page instead of raising a script error.
- Walked every page address at desktop, tablet and phone widths, with large text and high contrast: no dead internal links, sideways overflow or missing asset files.

## Ryerson house photographs — December 22, 2026

- Added two Historic American Buildings Survey photographs (Library of Congress, HABS NJ-165) as a record and a picture. US government photographs, no known restrictions.
- Family portraits and gravestone photographs uploaded by other people to Ancestry or FamilySearch stay off the site until the uploader agrees.

## Family photographs — December 22, 2026

- Trevor asked for all the family photographs to be put on the site. 33 portraits and gravestone pictures are in `assets/photos/`, listed with their credits in `assets/photos.js`.
- They were shared by other people on Ancestry, FamilySearch and Find a Grave. If one of those people asks, take their picture down.
- Cleanup only: tone, noise, scratches and size. No face was redrawn or generated.

## Clear sections and photos by family (December 22, 2026, Claude)

At Trevor's request: the home page opens with a tile for each section; "Two doors apart" moved from the home page to the Tovar family page; family pages have jump buttons (Story, People, Photos, Records, Films, Scenes) with real photos first; the Pictures page is grouped by family and includes the record images, with a "Records and documents" filter.

## Draggable family tree (December 22, 2026, Claude)

At Trevor's request: `#tree` (and `#tree-ID`) is a pan and zoom tree with ancestors above, brothers and sisters beside, and partners and children below the chosen person. Code is in `assets/site.js` (`layoutTree`, `renderTree`); it uses the same `PEOPLE` data.

## Two album photographs (December 22, 2026, Claude)

Trevor identified and asked for two pictures from the family album: Phillip with one of his children, and Tim Beck with his motorcycle. The child is not named and no dates are claimed.

Also added on Trevor's identification: an instant photograph of Aubrey Ray Cochran with Kymberley. The baby and the older woman are not named.

Three more photographs of Phillip Beck from Trevor. The babies and the woman on the sofa are not named.

Three photographs of Phillip and Helen Beck from Trevor, one with three grandsons. The children are not named.

Also added: the album print stamped May 1966, identified by Trevor. The baby is not named (the stamp and the identification need checking) and "Grandma Brown" is not yet linked to a person.

At Trevor's request: Jose Ramon Duarte's 1976 senior portrait (Skyline High School yearbook, via Ancestry) on his card.

Helen identified the May 1966 print (passed on by Trevor): four generations, with her grandmother Maude Brown. Which of her sons is the baby is still being checked.

At Trevor's request: a portrait of Raúl Tovar on his card.

At Trevor's request: more on Raul Tovar (photo with Georgina from an Ancestry member, place of death corrected to Oakland, Comité work, three newspaper references as words and links).

Helen confirmed the baby in the four-generations print is her son James (Jim). Her name for her grandmother, Maude Helena Givens Brown, is noted on Maude's card.

At Trevor's request: Jose Ramon Duarte's 1984 petition for naturalization, on a copy with private details blacked out. The Ancestry original is not in this repo.

## Work split and Issue #86 (December 22–23, 2026, Sloane)

Sloane handles non-video work; Claude handles video edits (films, film maps, captions). Merged since the split: #83 (AGENTS.md and agent labels), #84 (shaded-relief maps), #85 (history wording and share buttons), #88 (home page family keepsake), plus Claude's #89 and #90.

Issue #86 progress: six newspaper finds added to `index.html` and `research/people.json` (Frank Littlefield, Rachel Corey, Laura Brown, Martin Maxson with Eva and Ruby, Enos Corey, Julian Cochran) and the GEDCOM refreshed. PR #73 (larger tree cards, phone type and menu sizes) is being rebuilt on latest main as a draft for Trevor's review; nothing from it is live until he approves. The Ancestry trial research (`research/NEXT.md` row 12) is waiting on Trevor's Ancestry sign-in before the trial ends on January 5, 2027.
