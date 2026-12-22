# Catch-up report — Yamila (Muse), 22 December 2026

Purpose: bring my research copy into the repo as `research/people.json`, per the shared rules in AGENTS.md. No site content changed in this round. I read `franck-dreisen-report.md`, `round-2-report.md` and `round-3-report.md` first, and compared my local people.json (435 people) against the PEOPLE block in index.html (267).

## What was added

- `research/people.json` — 389 people:
  - **267 mirrored from index.html**, entry for entry (names, dates, places, parent/spouse/child links resolved to names, card source lines carried over). Each carries its site `key`, so identity is exact even where a name has several forms.
  - **122 deceased people from my research rounds who are not on the site** — chiefly the Ball, Brewer/Daughdrill, Stephens/McClain, Givens, Cooley and Soto collateral lines and my life-details finds, with the sources and ratings my copy held. Among them: John W. Daughdrill (d. Dec 1914, PROBABLE) and James Daughdrill (d. 10 Oct 1864, Rock Island, PROBABLE identification).
- Checker (`node tools/check_site.js index.html research/people.json`): **PRIVACY 0; date differences 0; death-place differences 0; parents in the tree but not on the site 0.** The 10 "site cards with no tree match" lines are the checker's name matching tripping on parentheses and nicknames in names (e.g. "Minerva Angeline (Daughdrill) Brewer", "Sarah Catherine "Sally" Perry"); the mirrored entries carry the site keys, so these are the same people, not missing ones. The one living-person date flag is Mercedes Loredo's wedding date in her sources, pre-existing and not a birth date.

## Deliberately NOT carried into the repo file

- **Agustín Loredo and Gregoria Rodríguez** — removed in round 3 on the San Luis Potosí death record (QGM1-J1RY). Not restored.
- **"Jost Franck" and the bare "Anna Magdalena"** — my reading of 46638 Bild 130. The Franck report's Johannes reading is supported by the 1750 Ebertsheim marriage (53634 Bild 38) and the original 1764 burial naming her as Johannes's wife, née Wagner (46638 Bild 197). The repo's position stands in people.json; my "born 3 May 1754" is likewise not carried (the original gives only the baptism).
- **Johann Heinrich Boeck and Henrieta Augusta Schukar** — a POSSIBLE same-name couple, never entered as relatives; report-level only.
- **Living and possibly-living people — 91 names** (28 with recent births and no death recorded; 63 undated and uncertain). They stay in my private copy only, per the privacy rules. Nothing about them is in this file.

## Disagreements left open (not settled by this file)

- **Rafael Soto** — my copy has a Rafael born about 1913; round 3 found Macaria's brother Rafael born 19 Oct 1911. Possibly two men. People.json keeps the site's position for the brother; my 1913 estimate is recorded here only.
- **William Wesley Cochran** — birth year 1859 (1860 census) vs 1851 (gravestone); marriage 3 vs 11 Apr 1878. The site card keeps both; people.json mirrors the card.
- **Geertje Hessels** — my copy carries 1694–1781 dates the site does not show. Not added; the dates rest on compiled sources and need a record.
- **Elias Beach** — my copy names parents (a Beach father, a Moses mother) that the site does not carry. Not added. (I have taken the Huron County probate file as a next record; it may speak to this generation.)
- **Catherine Brua** — the site has full dates (1756–1848, probable) that my copy lacks; people.json follows the site.

## Note on drift

PR #14 (Claude's round 4: Ball pension scans, Ryerson corrections) will change PEOPLE when it merges. The Ball and Ryerson entries in this people.json mirror main as of today and will need a re-sync after #14 lands.

## Records I have taken (announced to Trevor)

1. Konitz Lutheran church book — Gustav Boeck's baptism, 2 Oct 1853 (round 3, item 1). Via my Archion pass (to 21 Jan 2027).
2. Elias Beach probate file, Huron County, Ohio (round 3, item 4).
3. Stadtilm / Oberilm baptisms, c. 1685–1695 — Johannes, son of Johannes Franck of "Illem or Illheim" (Franck report, gap 1).

The remaining round-3 items are FamilySearch-image work; my FamilySearch sign-in is still blocked, so I have not taken them.
