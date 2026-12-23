# Profile Integrity, Media, Map & Accessibility Site Audit

**Date:** December 22, 2026 (Chief of Staff — Non-Video Wave 1)
**Branch baseline:** `origin/main` (`fa65532`, post PR #69)
**Automated baseline check:** `node tools/check_site.js index.html research/people.json` — **PASS (0 privacy errors, 0 date differences, 0 death-place differences, 0 ambiguous names, 0 unmatched cards).**

> Note from `check_site.js`: 1 informational living-person notice — `mercedesLoredo` (Mercedes Loredo, living) shows `1950-12-18` in sources text (confirm this is a marriage/event date, not a birth date).

## 1. Profile Completeness (`index.html` `PEOPLE` — 439 Cards)

| Metric | Count | Notes |
|---|---:|---|
| Total site cards | 439 | 412 deceased, 27 living / assumed living |
| Deceased cards missing `sources` | 20 | Priority for citation backfilling |
| Deceased cards missing `born` | 98 | Mostly earlier generations (17th–19th c.) |
| Deceased cards missing `died` | 125 | Includes early ancestors and collateral siblings |
| Site cards with structured per-card `bio`/`note` | 0 / 439 | Site currently uses narrative sections + `sources` strings rather than per-card `bio` fields; expanding structured biographies is a Wave 2 opportunity |

### Deceased Site Cards Missing `sources` (20)
- **Edsall F. Ryerson** (`edsallR`, Ryerson line)
- **Esther (Ryerson) Roe** (`estherR`, Ryerson line)
- **Susan Agnes Ryerson** (`susanAgnesR`, Ryerson line)
- **John W. Brown Sr.** (`johnBrownSr`, Brown line)
- **Jesse Allen** (`jesseAllen`, Allen line)
- **John Roseberry** (`johnRoseberry`, Roseberry line)
- **Susan** (`susanT`, Beck line (by marriage))
- **Ezra Beck** (`ezra`, Beck line)
- **Isen Beck** (`isen`, Beck line)
- **Rosalyn Beck** (`rosalyn`, Beck line)
- **John Frank** (`johnFrank`, Franc / Frank line)
- **Grant Mitchell** (`grantMitchell`, Mitchell line)
- **Carl Brown** (`carlBrown`, Brown line)
- **James Brown** (`jamesBrown`, Brown line)
- **Gladys Edna Brown** (`gladysBrown`, Brown line)
- **James Earl Brown** (`jamesEarlBrown`, Brown line)
- **Mary Breland** (`maryBreland`, Breland line)
- **Aubrey Ray Cochran** (`aubreyRayCochran`, Cochran line)
- **Francis (Ball) Brewer** (`francisBrewer`, Ball line)
- **Joshua Parker** (`joshuaParker`, Cochran line (by marriage))

## 2. Relationship Symmetry Audit

- **`index.html` `PEOPLE` (439 cards):** **0 symmetry errors.** Every parent<->child and spouse<->spouse key reference is valid and bidirectional.
- **`research/people.json` (572 entries):**
  - **0 site-to-site asymmetry errors.**
  - **146 one-way parent links from research-only children:** Research-only entries (no `.key` field) point to site-synced parents whose `children` arrays mirror `index.html`. This is a known schema convention, not a site bug, though `tools/export_gedcom.js` should be verified to ensure all research-only children attach cleanly in GEDCOM output.
  - **30 unresolved parent-name references** in `research/people.json` (where a research-only person lists a parent name that has no matching standalone entry in `people.json`):
    - Lola M McLaine -> `Mary Florence Lambert`
    - Mary Harrison -> `Joseph Brooks`
    - Mitchell Harrison -> `William Harrison`
    - Mitchell Harrison -> `Hanah`
    - Sarah Ryerson -> `George M Ryerson`
    - William Ball (died 1729) -> `John Ball`
    - William Ball (died 1729) -> `Robart Ball`
    - Gelly Brewer -> `Isabell Brewer`
    - W. E. Brewer -> `Minerva Angeline Daughdrill`
    - T. T. Brewer -> `Minerva Angeline Daughdrill`
    - S. D. Brewer -> `Minerva Angeline Daughdrill`
    - J. L. Brewer -> `Minerva Angeline Daughdrill`
    - S. A. Brewer -> `Minerva Angeline Daughdrill`
    - E. A. Brewer -> `Minerva Angeline Daughdrill`
    - Peter Burner -> `Isabell Brewer`
    - Jane Burner -> `Isabell Brewer`
    - Gillie Brewer -> `Isabell Brewer`
    - Margaret Brewer -> `Isabell Brewer`
    - Dorothea Elisabeth Boeck -> `Friedrich Andreas Jakob Schönrock`
    - Dorothea Elisabeth Boeck -> `Sophie Dorothea Marie Schönrock`
    - Johannis (John) G. Ryerson -> `Joris George Martenzen Ryerson Sr.`
    - Lucia Castro -> `Estanislao Castro`
    - Lucia Castro -> `Tomasa Catana`
    - Juan Victoriano -> `Teodoro Victoriano`
    - Toribio Rodriguez -> `Librado Rodriguez`
    - James Mitchell II -> `James Mitchell *`
    - Henry Brewer -> `Isabell Brewer`
    - Reese Brewer -> `Isabell Brewer`
    - Jose Ramon de Refugio Duarte -> `Jose Duarte`
    - Jose Ramon de Refugio Duarte -> `Tea Jepis`

## 3. Links, Media & Asset Integrity

- **Broken internal routes:** **0.** (`#map-before` at `index.html:384` is dynamically routed by `assets/site.js:846` via `hash.startsWith("map-")` -> `showMap(hash.slice(4))`.)
- **Missing media files:** **0** in `assets/photos.js` (46/46 present) and **0** in `index.html`.
- **Missing `alt` attributes:** **0** across all 103 `<img>` tags in `index.html` and all 46 entries in `assets/photos.js`.
- **Unreferenced image files in `assets/` root (2):**
  - `assets/phillip-uniform.webp` (present on disk, not referenced in `index.html` or `assets/photos.js` — keep for owner review; do not delete without approval).
  - `assets/img-01.jpg` (present on disk, not referenced in `index.html`).
- **External URLs in `index.html`:** 40 URLs (FamilySearch, Fold3, MDAH, Library of Congress, NARA, Ancestry, Poznan Project, Legacy.com, Newspapers.com, Archion, Internet Archive, Natural Earth).

## 4. Migration Maps Audit

- Current maps live under `<section class="page" id="maps">` and `#our-story` (e.g., 1881 Beck crossing Hamburg -> Leith -> Glasgow -> New York -> Ohio -> California; Prussian towns map `#map-before`).
- **Verified geographic/chronological gaps for Wave 2 map updates (requires Trevor's design approval per `AGENTS.md`):**
  1. **Duarte line:** San José del Cabo, Baja California Sur -> Oakland, California (1956–1976).
  2. **Tovar / Loredo / Soto lines:** Tula (Tamaulipas), San Diego de la Unión (Guanajuato), and San Luis Potosí -> Harlingen/Combes (Cameron County, TX) -> Oakland/East Bay (CA).
  3. **Beck / Boeck Prussian origins:** Add Königsberg in der Neumark (Chojna) & Bernickow (Barnkowo) for Johann Heinrich Boeck / Schuckar alongside Kolmar (Chodzież), Filehne (Wieleń), and Schneidemühl (Piła); clearly flag Rosa Boeck's 1881–1883 crossing route as *unconfirmed*.
  4. **Southern lines (Cochran, Brewer, Ball, Daughdrill, Hardy):** Bertie County, NC -> Barnwell, SC -> Greene County, MS -> Biloxi/Gulf Coast & California.

## 5. Mobile Sizing & Elderly-Reader Accessibility Audit

- **Strengths already on `main` (via PR #30–#32, #55–#56, #59):**
  - Self-hosted **Atkinson Hyperlegible Next** & **Alegreya** fonts (`assets/fonts/`).
  - 4-tier reading-size preference (`html[data-textsize="0".."3"]`), light/dark mode toggle, `prefers-reduced-motion` support, and print stylesheet.
  - Computed static contrast >= 6.15:1 across core palette pairs.
  - Automated Playwright smoke (`tools/visual_smoke.mjs`) and exhaustive route crawl (`tools/crawl_routes.mjs`) at 360px, 390px, 768px, and 1360px.
- **Specific findings for Wave 2 polish (held for Trevor's design approval per `AGENTS.md`):**
  1. **Sub-14px text in 3 rules (`assets/site.css`):**
     - `site.css:242`: `@media (max-width:900px)` sets `.map-stop .ms-name { font-size: 13px; }` (hardcoded `px`, does not scale smoothly with `data-textsize` root `rem`).
     - `site.css:616–617`: `.tcard .pdates` and `.tcard .open` use `font-size: 12px;` inside the draggable family tree cards (`176px × 76px`), which can be small for elderly readers on phones.
  2. **Recommended non-destructive fix (pending owner approval):** Convert those 3 hardcoded `12px`/`13px` rules to `rem` (min `0.875rem` / `14px` at default size, scaling cleanly with `data-textsize="2"` and `"3"`), verify tap targets >= `44×44px` on mobile tree controls, and re-run `tools/visual_smoke.mjs` + `tools/crawl_routes.mjs`.
