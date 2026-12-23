# Production Manifest — 17 Historical Documentary Films

Last updated: 2026-12-23 (Phillip photo inventory + coordination notes)

## Summary
All 17 films have third-person English and Spanish narration tracks (David/Elian voices) plus captions in `assets/documentary/` on branch `astra/david-elian` (PR #62, draft). Original visual MP4s and artwork are preserved on main. Phillip Beck tribute includes a technical animation insert (`diagram.mp4` and related).

**Coordination:** No other bots are currently working on this repo. Stay on this draft PR with incremental commits. Prioritize Phillip as gold-standard template. GitHub Actions/LFS budgets are $0; render locally and watch file sizes (<100 MB). ElevenLabs: existing credits only. Keep PR in draft; no publish until owner review.

Prioritize Phillip. Do not publish until full QA (pronunciation, caption sync, visual pacing, mobile/Safari/fullscreen, language switch, downloadable remasters).

## Film Status

| # | Film | Key | Narration (EN/ES) | Captions | Visuals | Notes |
|---|------|-----|-------------------|----------|---------|-------|
| 1 | Ball | ball | Yes (m4a) | Yes (vtt) | field-f46978/ball.mp4 | Field short |
| 2 | Beck Line | beck-line | Yes | Yes | assets/films/beck-line.mp4 | Main line film |
| 3 | Before the Crossing | before | Yes | Yes | field-f46978/before.mp4 | Field short |
| 4 | Brewer | brewer | Yes | Yes | field-f46978/brewer.mp4 | Field short |
| 5 | Coppersmith Animated | coppersmith-animated | Yes | Yes | assets/films/coppersmith-animated.mp4 | Companion animation |
| 6 | Crossing Map 1881 | crossing-map-1881 | Yes | Yes | assets/films/crossing-map-1881.mp4 | Companion map |
| 7 | Daughdrill | daughdrill | Yes | Yes | field-f46978/daughdrill.mp4 | Field short |
| 8 | Draft Cards | draft | Yes | Yes | field-f46978/draft.mp4 | Field short |
| 9 | Duarte Line | duarte-line | Yes | Yes | assets/films/duarte-line.mp4 | Main line film |
| 10 | Franc Line | franc-line | Yes | Yes | assets/films/franc-line.mp4 | Main line film |
| 11 | Givens | givens | Yes | Yes | field-f46978/givens.mp4 | Field short |
| 12 | Ohio / Mitchell | ohio | Yes | Yes | field-f46978/ohio.mp4 | Field short |
| 13 | Parish Weddings | parish | Yes (assumed) | Yes | field-f46978/parish.mp4 | Field short |
| 14 | Phillip Beck Tribute | phillip | Yes | Yes | assets/films/phillip.mp4 + diagram animation | **PRIORITY**. Authentic family photos available (see below). Technical animation at ~46-58s. |
| 15 | Ruby | ruby | Yes | Yes | field-f46978/ruby.mp4 | Field short |
| 16 | Tovar Line | tovar-line | Yes | Yes | assets/films/tovar-line.mp4 | Main line film |
| 17 | Tovar Road | tovar-road | Yes | Yes | assets/films/tovar-road.mp4 | Companion |

## Phillip Beck — Authorized Family Photographs (ready for incorporation)
From `assets/photos/` and `assets/photos.js` (family album, cleaned, owner-authorized):
- `phillip-with-child.webp` — Phillip with one of his children at home (nativity scene visible)
- `phillip-laughing-baby.webp` — Phillip holding a laughing baby
- `phillip-newborn.webp` — Phillip cradling a newborn
- `phillip-sofa.webp` — Phillip on sofa with baby
- `helen-phillip-at-home.webp` — Helen and Phillip at home
- `phillip-grandsons.webp` — Phillip with three grandsons
- Plus existing Air Force group/portrait and river photographs referenced in prior remaster notes.

These should be labeled as authentic family photographs (not reconstructions). Prefer them over illustrated shots where they fit the narration (Air Force years, family life, drafting career context).

## Remaining Tasks
- Verify pronunciation, translation accuracy, and caption sync for all tracks (EN/ES; add German where historically relevant, e.g. Boeck/Mittelstaedt lines).
- Refine narration style if needed (mature, resonant, natural; third-person premium documentary). Existing tracks are already third-person.
- Create/improve animated maps, migration routes, family relationship diagrams, engineering diagrams (esp. Phillip technical sequence).
- Improve visual pacing, camera movement, transitions; avoid generic AI slideshow look. Distinguish archival vs reconstruction. Incorporate the photos listed above into Phillip.
- Select and mix cinematic soundtracks + ambience/SFX for each film (procedural score from prior remaster available as starting point).
- Render complete remastered MP4s with integrated visuals + audio (not browser overlays). Preserve originals as archival. Do locally (no Actions/LFS budget).
- Full QA: review every film end-to-end, correct weak scenes/narration/diagrams/audio.
- Test: mobile, desktop, Safari, fullscreen, captions, language switching, downloadable versions.
- Commit incrementally. Update this manifest with asset locations, render commands, QA results.

## Asset Locations
- Original visuals: `assets/films/` and `assets/field-f46978/`
- New narration/captions: `assets/documentary/` (PR #62 branch)
- Inserts/animations: `assets/documentary/inserts/` and `diagram.mp4`
- Family photos: `assets/photos/` (esp. phillip-*.webp)
- Research sources: `research/`

## Render Notes
Use ffmpeg (or equivalent) to mux narration + soundtrack + visuals into final MP4s. Keep originals untouched. Example command skeleton:
```
ffmpeg -i visual.mp4 -i narration.en.m4a -i soundtrack.mp3 -filter_complex "[1:a][2:a]amix=inputs=2:duration=first" -c:v copy -c:a aac output-remaster-en.mp4
```
(Adjust for exact mixing, captions burn-in or sidecar, etc. Watch output size <100 MB.)

## QA Checklist (per film)
- [ ] Pronunciation correct (names, places)
- [ ] Translation accurate, natural
- [ ] Caption sync ≤ 0.5s
- [ ] Visual pacing / transitions cinematic
- [ ] Historical accuracy (facts, uncertainty noted)
- [ ] Archival vs reconstruction labeled
- [ ] Audio mix professional (narration clear, music supportive)
- [ ] Mobile/Safari/fullscreen/language switch OK
- [ ] Downloadable version available

Next: Incorporate authorized family photographs into Phillip Beck tribute, refine technical animation sequence, then proceed to full remaster render for Phillip as the template. Coordinate via PR comments. No publication until all pass or blocker noted.