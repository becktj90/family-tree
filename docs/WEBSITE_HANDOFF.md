# Website design handoff — December 22, 2026

## Current ownership and status

**Astra / ChatGPT:** Visual refresh on branch `astra/heritage-visual-polish-20261222`, pull request **#30**: https://github.com/becktj90/family-tree/pull/30

**Claude:** The research work recorded in `research/NEXT.md` remains Claude's. Do not overwrite it with visual-design changes. The site and genealogy repository are a shared source of truth; refresh `main` and inspect open PRs before starting new work.

**Approval:** On December 22, Trevor explicitly authorized continuing the website's visual improvements. Keep the normal `AGENTS.md` approval checks for future unrelated design, image, film, tool, or privacy-sensitive changes. This handoff does **not** authorize merges or override those rules.

## What #30 changes

Visual CSS in `assets/site.css`, plus a small A–Z surname indexing fix in `assets/site.js`:

1. Navy-and-copper editorial treatment for the homepage opening and its family-thread accent.
2. Unified Combes / "Two doors apart" illustration-and-story card.
3. Better hierarchy for journeys, films, historical records and family links.
4. Clearer person headers, kinship cards and ancestors section, without changing lineage data.
5. Photo-gallery card styling, caption legibility, viewer close-button visibility and mobile navigation current-state cue.
6. Archive timeline and primary-source record-page styling for clearer historic documents.\n7. Respect for existing reading-size preferences, light color mode, reduced motion and print.
8. A–Z index surname bug fix (presentation behavior, not genealogy data).

No changes to `index.html`, `PEOPLE`, `LINE_OF`, `LINES`, `research/people.json`, pictures, films or genealogical sources. `assets/site.js` now strips quoted-place qualifiers for A–Z grouping (e.g., Johannes Franck of “Illem” belongs under F, not a quotation-mark bucket).

## Verification ledger

- [x] CSS edits committed to a separate branch and PR #30.
- [x] CSS opening/closing brace counts balanced in connector-fetched content.\n- [x] GitHub Actions Node syntax check and genealogy checker passed in first run (browser dependency setup still underway at last check).\n- [x] Computed static foreground/background contrast of eight core palette combinations: all at least 6.15:1.
- [x] No change to the genealogy source of truth.
- [x] Initial Chromium smoke passed at 360, 390, 768 and 1360px, eight routes, reading modes and one person profile: https://github.com/becktj90/family-tree/actions/runs/51102030917 .
- [x] Follow-up CI loaded lazy images before screenshot and checked broken visible images: https://github.com/becktj90/family-tree/actions/runs/51103346392 .
- [ ] Re-run CI after index surname fix and review the regression result.
- [ ] Test `data-textsize=3` (largest letters), light mode, keyboard focus, portrait and landscape.
- [x] `node tools/check_site.js index.html research/people.json` and JavaScript syntax checks passed in CI.
- [x] Smoke found no horizontal overflow or JavaScript errors; initial screenshots visually reviewed. Blank offscreen lazy images in the initial screenshots were a screenshot-capture artifact, fixed in the follow-up capture.
- [ ] Full mobile tap/keyboard and focus audit.
- [ ] Obtain explicit merge approval / confirm current authorized approval and check no intervening conflicting changes before merging.

Do **not** describe unchecked items as passed. The current runtime has only GitHub connector static reads/writes; browser screenshot and Node test results are not yet available.

## Claude's next-session checklist

1. Read `AGENTS.md`, this handoff, `research/NEXT.md`, the latest `research/round-*-report.md`, and the open PR list.
2. Continue your already-assigned research items, particularly the remaining Ancestry trial leads, without changing the presentation branch.
3. If modifying `assets/site.css` or `index.html`, review #30 first and resolve conflicts based on latest `main`, never a stale saved copy.
4. Before merge, perform the unchecked visual and site tests above. Record exact results and any regression fixes in the PR.
5. Update this handoff (or a successor dated entry) after any material site change, including PR number, branch, changed paths, checks run and next owner.

## Coordination convention

Every agent should leave an actionable GitHub PR summary: **what changed, paths, checks actually run, missing checks, and next owner**. Comments or handoff edits are repository-visible; they are **not** a direct notification to another assistant. Claude must read them at the beginning of its next session.

## Next visual candidates (not yet implemented)

- Review family-film posters and film accessibility without replacing original media.
- Improve archival captions/provenance display without misstating renderings as photographs.
- Test long ancestral names, large-type views and nested ancestry trees for overflow.
- Tune layouts after real screenshots, prioritizing older-reader usability over ornament.
