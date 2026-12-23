# English / Spanish switch

A small globe button (`EN` / `ES`) in the header, right beside the `Aa` reading-size button, switches the interface between English (the default) and Spanish.

## How it works

- `assets/i18n-es.js` holds the Spanish interface text: one exact-match table (English → Spanish), a few sentence patterns (for example "Father of A, B and 2 more") and a date translator ("March 5, 1883, in Dennison, Ohio" → "5 de marzo de 1883, en Dennison, Ohio").
- `assets/i18n.js` swaps that text in and out. A `MutationObserver` translates whatever `site.js` draws later (people lists, family and person pages, the tree, records, pop-ups), so `site.js` and `index.html` stay written in English and need no changes when content is added.
- The choice is saved in `localStorage` under `familyTreeLang`. `?lang=es` or `?lang=en` in the address overrides it and is remembered.
- It sets `<html lang>` and translates the page title. Switching back to English restores the exact original text and redraws the current page.

## What is translated, and what is not

Translated: menus, buttons, headings, labels, helper text, relationship words, counts, empty states and dates.

Left as written, on purpose: names, places, quoted records and source citations, the long story paragraphs, picture descriptions and record titles, and the narration of the films (the films have English captions only, so the player is unchanged and no video file is touched). Spanish mode shows a short note about this in the footer.

Anything without a Spanish entry is simply left in English. Nothing is ever blanked out.

## Adding or fixing a Spanish string

Add the English text (with a plain apostrophe) and its Spanish to the `EXACT` table in `assets/i18n-es.js`. For text with a name or number inside it, add a pattern to `PATTERNS`. Names and living-person details are never translated or changed, so the privacy rules in `AGENTS.md` are unaffected.
