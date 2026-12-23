# Rules for every agent working on this family tree

Trevor Beck owns this project. Several agents work on it, including Sloane (Grok Bot), Yamila (Muse), Claude and Astra (ChatGPT). **This repo is the one main source for all of them.** Read from it, write to it, and don't keep a separate master copy anywhere else. Anything not in the repo doesn't count as saved.

## Where things live

- `index.html`, `PEOPLE` block: the master for everyone shown on family.beckify.com.
- `research/people.json`: every deceased person any agent has found, including those not on the site, with sources and ratings. It must match `index.html` for anyone in both.
- `research/family-tree.ged`: made by running `node tools/export_gedcom.js`. Never edit it by hand.
- `research/NEXT.md`: what to look for next and who has it. Check it before you start, so two agents never do the same work.
- GitHub Issues & PR labels: use `agent:sloane`, `agent:claude`, `agent:astra`, `agent:muse` to claim or hand off tasks, and `needs-trevor` when waiting on Trevor's decision.
- `research/images/`: record images that belong to the research but not to the site. Only pictures free to publish: no FamilySearch or Ancestry member copies.
- `research/*.md`: one report per research round, with record numbers, ratings, conflicts and searches that found nothing. Read the newest first.

## Privacy

Treat this repo as public. Never put in it:

- a living person's full birth date, address, contact details or documents
- anyone's Social Security number

If you can't tell whether someone is living, treat them as living.

## Research

- **CONFIRMED:** the original record was read.
- **PROBABLE:** strong evidence, or several sources that agree.
- **POSSIBLE:** a lead only. It goes in the report, never in the tree as a relative.
- Say whether you saw the original image or only an index.
- Give the source and record number for every new fact.
- When sources disagree, keep both and say so. Don't overwrite another agent's finding without new evidence, and explain the change in your report.
- Search the tree for a person before adding them, including other spellings.

## Making changes

1. Pull `main` right before you start. Put your name on the item in `research/NEXT.md`. Check open pull requests so two agents don't edit the same family line.
2. Work on a new branch: `sloane/<topic>`, `muse/<topic>`, `claude/<topic>` or `astra/<topic>`.
3. Make small edits. Never replace `index.html` with a saved copy.
4. Put the site, `people.json`, GEDCOM and report changes in the same pull request.
5. Check that parent, child and spouse links match in both directions, that the page scripts run, and that no living person's details show. Also run `node tools/check_site.js index.html research/people.json`.
6. In the pull request, list who was added, changed or removed, and why.
7. Pull `main` again before merging, and fix any conflicts by hand.

## Merging

Trevor has approved merging **new research data** without asking him each time (December 22, 2026). That covers new people, facts, sources and reports, and corrections backed by a cited record, once every check in step 5 passes.

Ask Trevor first before you:

- remove a person or a family link without a record that rules it out
- add or change anything about a living person
- change the design, films, pictures or tools
- change these rules
- settle a disagreement with another agent's finding when the evidence is mixed

If something blocks you, tell Trevor. Don't work around it.
