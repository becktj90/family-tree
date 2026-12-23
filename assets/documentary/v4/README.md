# Eleven v4 narration cuts (December 2026)

Each of the 17 films has two extra cuts beside its original MP4:

- `<slug>-en.mp4` / `<slug>-en.vtt` — English, ElevenLabs `eleven_v4`, voice **David - Deep Audiobook & Documentary** (`cCYjmrGZaI86GUJ7F2Nn`)
- `<slug>-es.mp4` / `<slug>-es.vtt` — Spanish, ElevenLabs `eleven_v4`, voice **Elian - Warm Spanish Audiobook** (`tBwxAcGp7nudFaakOs8w`)

The 17 original MP4s (`assets/films/*.mp4`, `assets/field-f46978/*.mp4`) and their captions are never changed. Edited copies go somewhere else: in this folder, in `assets/films/edited/`, or in the remastered HLS streams. The Films page plays the original narration as the **Original** choice: from the HLS stream for the four long films, from `assets/films/edited/` for `phillip` and `coppersmith-animated`, and from the original MP4 for the rest.

## How they were made

- Script text: the English and Spanish captions of PR #62 (`assets/documentary/<slug>.en.vtt` / `.es.vtt`), joined into one script per film and language (40,615 characters in all).
- One `eleven_v4` text-to-speech call per film and language (`/with-timestamps`, `language_code` en/es). The returned character timings re-time the captions.
- Picture: the original MP4's video track, re-timed with gentle, smoothed speed changes (about 0.8x to 1.6x at the extremes, usually 1.0x to 1.4x) so each caption line meets its scene in the original. Where the new narration is much shorter than the picture, pauses are added at sentence ends instead of speeding the picture past 1.2x on average.
- Audio: narration normalised to about -16 LUFS (two-pass loudnorm), a quiet score from `tools/cinema/music.py` ducked under the voice, 1.6 s fade-out. H.264 (CRF 27, slow) + AAC 128 kb/s, `+faststart`. Every file is well under GitHub's 100 MB limit.
- The score is newly synthesised with the repo's own score script. It is **not** the score baked into the original MP4s, which cannot be separated from the old narration.
- Lower-third labels burned into the pictures are still English in the Spanish cuts. Spanish captions are provided as WebVTT.
- The PR #62 diagram inserts are not included. This branch does not depend on that PR.

`player.js` adds the English / Español / Original buttons to each film card on the Films page. It defaults to English, or to Español when `localStorage.familyTreeLang === 'es'`.

`tools/cinema/eleven_v4/` has the scripts used (paths assume the build machine layout).
