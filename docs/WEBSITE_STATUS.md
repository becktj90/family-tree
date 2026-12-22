# Shared website work status — 2026-12-22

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

The new `tools/crawl_routes.mjs` walks every person, family and historical-record page at phone and desktop widths. It checks that the router displays the correct profile, a kinship card exists, and each page fits the viewport without JavaScript errors. It changes no site content. CI results must be checked before merging.

