# Profile Integrity, Media, Map & Accessibility Site Audit

**Date:** December 22, 2026 (Chief of Staff — Non-Video Wave 1; Wave 2 corrections and verification are marked **Wave 2** below)
**Branch baseline:** `origin/main` (`fa65532`, post PR #69)
**Automated baseline check:** `node tools/check_site.js index.html research/people.json` — **PASS (0 privacy errors, 0 date differences, 0 death-place differences, 0 ambiguous names, 0 unmatched cards).**

> Note from `check_site.js`: 1 informational living-person notice — `mercedesLoredo` (Mercedes Loredo, living) shows `1950-12-18` in sources text (confirm this is a marriage/event date, not a birth date).

> **Wave 2 corrections to Wave 1 (December 22, 2026):**
> 1. `assets/phillip-uniform.webp` **is used.** Wave 1 only searched `index.html` and `assets/photos.js`. It is referenced at `assets/site.js:443` (Pictures gallery entry for Phillip Beck), styled at `assets/site.css:583`, and used by `tools/cinema/hero.py`. A headless-browser run confirmed it loads on the Pictures page (2 img elements, 1 request). It stays.
> 2. `assets/img-01.jpg` is the one genuinely unreferenced image (details in §3). It stays too.
> 3. There were **4** sub-14px rules, not 3: Wave 1 missed `.mainnav a { font-size:12.5px !important }` in the ≤860px block, which is the mobile bottom navigation. All four are fixed (§7).
> 4. Of the "20 deceased cards missing sources", **4 are living or assumed living** (`susanT`, `ezra`, `isen`, `rosalyn`: no dates, and the children and spouse of people born 1965–1988). The true count was 16 deceased. After Wave 2, **9 are sourced and 7 deceased remain** (§1).
> 5. The 30 unresolved parent references are now **17** (§6).

## 1. Profile Completeness (`index.html` `PEOPLE` — 439 Cards)

| Metric | Count | Notes |
|---|---:|---|
| Total site cards | 439 | 412 deceased, 27 living / assumed living |
| Deceased cards missing `sources` | 20 | Priority for citation backfilling |
| Deceased cards missing `born` | 98 | Mostly earlier generations (17th–19th c.) |
| Deceased cards missing `died` | 125 | Includes early ancestors and collateral siblings |
| Site cards with structured per-card `bio`/`note` | 0 / 439 | Site currently uses narrative sections + `sources` strings rather than per-card `bio` fields; expanding structured biographies is a Wave 2 opportunity |

### Deceased Site Cards Missing `sources` (20) — Wave 2 status

| Card | Wave 2 result |
|---|---|
| `edsallR`, `estherR`, `susanAgnesR` | **Sourced** (Ryerson Genealogy 1916 pp. 152–153 and Beers 1894 pp. 287–288; birth PROBABLE, deaths still unverified) |
| `johnRoseberry` | **Sourced** (Katie Roseberry's death certificate names him as father; no dates) |
| `jesseAllen`, `grantMitchell`, `johnFrank`, `maryBreland`, `francisBrewer` | **Sourced** with compiled and cross-card evidence, each caveated on the card |
| `susanT`, `ezra`, `isen`, `rosalyn` | **Living / assumed living: left alone** (no dates, relatives born 1965–1988) |
| `johnBrownSr`, `carlBrown`, `jamesBrown`, `gladysBrown`, `jamesEarlBrown`, `aubreyRayCochran`, `joshuaParker` | **Still unsourced**: searched, no citable public record. See `research/round-14-wave2-report.md` for what is needed |

Counts after Wave 2: 439 cards; the 20 flagged = 9 now sourced + 7 deceased unsourced + 4 living excluded. Cards with a `sources` field: 407 of 439 (was 398). The original Wave 1 list follows.

### Deceased Site Cards Missing `sources` (20) — original Wave 1 list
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
  - **30 unresolved parent-name references (Wave 2: 13 aligned, 17 remain; see §6)** in `research/people.json` (where a research-only person lists a parent name that has no matching standalone entry in `people.json`):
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
  - **Wave 2: `assets/phillip-uniform.webp` is referenced** (`assets/site.js:443`, `assets/site.css:583`, `tools/cinema/hero.py`) and loads on the Pictures page. Wave 1's "unreferenced" was wrong; no action.
  - **Wave 2: `assets/img-01.jpg` (1400×788) is the only unreferenced image.** It is a generated, illustrated Atlantic-crossing map, not a photograph. Nothing in `index.html`, `assets/site.js` (other than the `made` flag regex at line 428, which still names it), `assets/site.css`, `tools/` or the docs loads it. Earlier versions of the site used it (last touched in commit `a0aca08`). Kept: not deleted, and no page needs it. Deleting it is Trevor's call.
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

## 6. Wave 2 parent-reference cleanup (`research/people.json`)

Of the 30 unresolved parent names, **13 were unambiguous spelling variants of existing records and were aligned** (all other fields untouched):

- Lola M McLaine → `Mary Florence (Lambert) McClain`
- W. E., T. T., S. D., J. L., S. A., E. A. Brewer → `Minerva Angeline (Daughdrill) Brewer`
- Gelly, Gillie, Margaret, Reese Brewer; Peter and Jane Burner → `Isabell (McInnis) Brewer`

**17 remain** (none is a typo): Henry Brewer → Isabell (she was born about 1803, so cannot be his mother; kinship POSSIBLE); Sarah Ryerson (b. about 1824) → "George M Ryerson" (b. 1821 in the tree, so impossible); Johannis (John) G. Ryerson (a duplicate of `johannisRyerson`; merge decision needed); James Mitchell II → "James Mitchell *" (v9 removed the line); William Ball (d. 1729) → John and Robart Ball; Mary Harrison → Joseph Brooks; Mitchell Harrison → William Harrison and Hanah; Dorothea Elisabeth Boeck → the two Schönrocks; Lucia Castro → Estanislao Castro and Tomasa Catana; Juan Victoriano → Teodoro Victoriano; Toribio Rodriguez → Librado Rodriguez; Jose Ramon de Refugio Duarte → Jose Duarte and Tea Jepis. Full reasoning: `research/round-14-wave2-report.md`.

## 7. Wave 2 accessibility fix and browser verification

**Changes (`assets/site.css`, `assets/site.js`; one commit):**

| Rule | Before | After |
|---|---|---|
| `@media (max-width:900px) .map-stop .ms-name` | `13px` | `.875rem` (scales with the reading-size setting) |
| `.tcard` (tree card base and name) | `13px` | `14px` |
| `.tcard .pdates` | `12px` | `14px` |
| `.tcard .open` | `12px` | `14px` |
| `.mainnav a` at ≤860px (Wave 1 missed this) | `12.5px !important` | `14px !important`, with `min-width:max-content` so the seven labels share the bar by content width instead of equal slots |
| Tree card box (`.tcard` and `TW/TH` in `site.js`) | 176×76 px | 188×84 px, so 14px text fits without clipping |

Tree cards stay in `px` on purpose, not the `rem` Wave 1 suggested: the card box is a fixed size laid out by JavaScript, so rem text would overflow at the larger reading sizes. The tree can still be zoomed with its +/− controls, which scales card text by the zoom factor; the computed font sizes below do not include that transform.

**Environment:** Google Chrome 157 (headless, `playwright-core` driving the system Chrome, because Playwright's own browsers are not installed on the box), site served by `python3 -m http.server`, branch `chief-of-staff/non-video-wave-2`.

| Check | Desktop 1440×900 | Mobile 390×844 (touch, DPR 2) |
|---|---|---|
| Routes loaded (start, tree, people, branches, our-story, the-crossing, old-country, ohio-california, even-earlier, maps, films, records, pictures, timeline) | 14/14 | 14/14 |
| Console errors, page errors, failed or ≥400 requests | **0** | **0** |
| Horizontal overflow (scrollWidth > viewport) | **0** routes | **0** routes |
| Visible text nodes with computed font-size < 14px | before **55** → after **0** | before **133** → after **0** |
| Tree: cards rendered / after +, −, Fit all, Centre / "Find a person" Beck | 22 / 22 / OK | 14 / 14 / OK |
| People: search "Franck" matches / open first profile | 6 / #person-silviaAguiar | 6 / #person-silviaAguiar |
| Bottom-nav label clipping at 320, 360, 375, 390, 430 px, default and largest reading size | n/a | none clipped; from 360 px up the labels are clear of each other; at **320 px the labels touch** (zero gap) |
| Tree cards with text clipped vertically (same widths and sizes) | n/a | 0 |

The repo's own tools, run unchanged against the same server: `tools/visual_smoke.mjs` (4 widths, 8 routes, largest-text/light mode, profile, search, lightbox) — **PASS**; `tools/crawl_routes.mjs` (439 people, 16 families, 57 records at 390 and 1360 px) — **PASS**. `node tools/check_site.js index.html research/people.json` — 0 privacy errors, 0 date differences, 0 death-place differences, 0 ambiguous names, 0 unmatched cards (same single living-person notice for `mercedesLoredo`).

**Tap targets (mobile, visible controls under 44×44 px):** none except the off-screen "Skip to the page" link (visible only when focused) and the "Has a document" checkbox, whose label is 62 px tall. On desktop the start-page line labels (`.tlabel`, 204×40 px, rows laid out by JavaScript) are 4 px short of 44 but are a mouse layout; left alone.

**Open for Trevor:** at 320 px wide the seven nav labels touch. That is an iPhone SE (1st generation) class screen. I did not shrink the type below 14px to avoid it. Say if you want a 320 px fix (for example, dropping the icons below 340 px).
