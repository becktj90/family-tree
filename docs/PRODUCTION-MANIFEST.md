# Production Manifest — 17 Historical Documentary Films

Last updated: 2026-12-23 (refined technical animation + full completion roadmap)

## Summary
All 17 films have third-person English and Spanish narration tracks (David/Elian voices) plus captions in `assets/documentary/` on branch `astra/david-elian` (PR #62, draft). Original visual MP4s and artwork are preserved on main. Phillip Beck tribute includes a technical animation insert (`diagram.mp4` and related).

**Coordination:** No other bots are currently working on this repo. Stay on this draft PR with incremental commits. Prioritize Phillip as gold-standard template. GitHub Actions/LFS budgets are $0; render locally and watch file sizes (<100 MB). ElevenLabs: existing credits only. Keep PR in draft; no publish until owner review.

**Progress:** Narration + captions complete for all 17. Authentic family photos inventoried for Phillip. Refined 12-second technical animation generated for Phillip's dimension/tolerance sequence (ready for local integration).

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
| 14 | Phillip Beck Tribute | phillip | Yes | Yes | assets/films/phillip.mp4 + diagram animation | **PRIORITY**. Authentic family photos ready. New refined technical animation available for ~46-58s insert. |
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

## Remaining Tasks to Finish All Videos
- [x] Narration (EN/ES third-person) and captions for all 17
- [x] Photo inventory for Phillip
- [ ] Integrate authentic family photographs into Phillip visual sequence (local edit)
- [ ] Replace/refine technical animation insert in Phillip (~46-58s) with new asset
- [ ] Create/improve animated maps and diagrams for other films as needed
- [ ] Add cinematic soundtracks + ambience for each film
- [ ] Mux complete remastered MP4s (visuals + narration + soundtrack) for all 17 — **must be done locally** due to file size and $0 LFS/Actions budget
- [ ] Full end-to-end QA on every film
- [ ] Test mobile, Safari, fullscreen, language switch, downloadable versions
- [ ] Owner review before any publish to family.beckify.com

## Asset Locations
- Original visuals: `assets/films/` and `assets/field-f46978/`
- New narration/captions: `assets/documentary/` (PR #62 branch)
- Inserts/animations: `assets/documentary/inserts/` and `diagram.mp4`
- Family photos: `assets/photos/` (esp. phillip-*.webp)
- Research sources: `research/`

## Local Render Steps (required to finish)
1. Download originals + narration tracks from the PR branch.
2. For Phillip: replace the technical segment and insert family photos with proper labels/credits.
3. Generate or select soundtracks.
4. Use ffmpeg (or equivalent) to mux:
```
ffmpeg -i visual.mp4 -i narration.en.m4a -i soundtrack.mp3 -filter_complex "[1:a][2:a]amix=inputs=2:duration=first" -c:v libx264 -c:a aac -movflags +faststart output-remaster-en.mp4
```
5. Keep outputs under 100 MB. Preserve originals as archival.
6. Commit remasters (or host separately if too large) and update this manifest with QA results.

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

Next: Local integration of photos + new technical animation into Phillip, then remaster template. Remaining 16 follow the same pattern. No publication until all pass or blocker noted.