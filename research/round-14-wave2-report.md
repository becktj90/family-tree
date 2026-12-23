# Round 14: Wave 2 — sources for flagged cards, parent-reference cleanup, image leads

22 December 2026. Chief of Staff. Every person named here is deceased unless marked.

## Sources added to site cards (9 of the 20 flagged)

Each string was added to the card's `sources` in `index.html` and mirrored in `research/people.json`. No fact on any card was changed, only its sources and ratings. Nothing here is rated CONFIRMED: no original record image was seen for any of these.

| Card | What was read | Result | Rating |
|---|---|---|---|
| `edsallR` Edsall F. Ryerson | *The Ryerson Genealogy* (1916), entry 153, pp. 152–153; Beers, *Commemorative Biographical Record of Huron and Lorain Counties* (1894), pp. 287–288 (both Internet Archive full text) | Both give "born August 12, 1853, in Huron county", a farmer; 1916 adds "m. Hattie Hinkley. No issue." Neither names Peru township or gives a death. | Birth PROBABLE; the 1924 Volusia County death is still carried from the old tree, unverified |
| `estherR` Esther (Ryerson) Roe | Same two books | "Esther P., born January 11, 1856, wife of A. G. Roe, of Peru township"; 1916 lists children Anna, an infant son, Clarence, Ryerson Roe | Birth PROBABLE; the 1944 death is unverified |
| `susanAgnesR` Susan Agnes Ryerson | Same two books | 1916: "Susan, Aug. 28, 1880". 1894: "Susie A., born August 28, 1880". **Neither prints "Agnes."** | Birth PROBABLE; the full name's source is not shown; the 1937 death is unverified |
| `johnRoseberry` John Roseberry | Katie Roseberry's Missouri death certificate (State File 38677), as already recorded on her card | Names her parents John Roseberry and Rebecca Calhoun. No record of John himself was found. | Existence as Katie's father PROBABLE; no dates |
| `jesseAllen` Jesse Allen | Tree on this site; WikiTree Splawn-103 (compiled) | WikiTree has Jesse Allen 1795–1834, married Sabrina about 1821; no record cited for him. Not adopted. | POSSIBLE/PROBABLE, compiled only |
| `grantMitchell` Grant Mitchell | Treece and Related Families tree (ACPL Genealogy Center, TNG); Baughman, *History of Huron County* (1909), vol. 2, Elias B. Mitchell biography | Tree: son of Elias Beach Mitchell and Cornelia Place, died 1864 (no day). Baughman confirms the parents' 4 Nov 1862 marriage; the OCR cuts off the start of the children's list, so Grant is not confirmed there. | PROBABLE; the 6 Sep 1864 day is unverified |
| `johnFrank` John Frank | Obituaries of Laura Ann Brown (1945) and Edgar Brown (1932); Valentin Franc's 1799 will; 1850 Bracken County census — all as already recorded on other cards | Links him as Laura Ann's father and as a Lancaster County son of Valentin. His own dates come from the old tree. | Parentage PROBABLE; dates unverified |
| `maryBreland` Mary Breland | FamilySearch Family Tree public page for Henry C. Cochran (user-submitted; seen in a search result) | Lists wife Mary Breland 1795–1860, married 1820. WikiTree's Mary Breland (Breland-386, b. about 1797, Pike County MS) has no spouse and is **not** matched. | POSSIBLE |
| `francisBrewer` Francis (Ball) Brewer | FamilySearch Family Tree public page (Frances Ball, 1884–1920); 1920 census index and Social Security index as already recorded on her husband's and son's cards | Born 27 Sep 1884 Winston County MS; married John Rush Brewer 24 Dec 1902; died 29 Feb 1920 Greene County; buried Unity Cemetery, Leakesville. Page cites no record. | PROBABLE |

### The 11 cards still without sources

- **Living or assumed living, so left alone (4):** `susanT` (Timothy's wife), `ezra`, `isen`, `rosalyn`. The Wave 1 audit counted them as deceased only because they have no dates. They are the children and spouse of people born 1965–1988. The "20" was really **16 deceased + 4 living.**
- **Deceased, searched, nothing citable found (7):**
  - `johnBrownSr` (about 1882 Kansas – 3 Apr 1955 Sacramento), `carlBrown` (about 1904), `jamesBrown` (about 1911), `gladysBrown` (1917–2005), `jamesEarlBrown` (1938–1986): searched FamilySearch ancestor pages, WikiTree, Find a Grave and obituary search results; every hit was a different Brown. Needs the 1910/1920/1930 Emporia census images, the California Death Index (1940–1997) and Social Security Death Index entries, and Sacramento obituaries, which need sign-in or paid access.
  - `aubreyRayCochran` (1942–2008): the only matches were Aubrey Anderson Cochran (his father, 1911–1987) and unrelated Aubrey Cochrans. Needs the Social Security Death Index or a Mississippi/Alabama obituary.
  - `joshuaParker` (died about 2021): only unrelated Joshua Parkers found. His children are living, so no obituary was chased further.

## people.json parent-reference cleanup (30 → 17)

Changed only where the unresolved string was an unambiguous spelling variant of an existing record. Both parents are on the same person in each case, which was checked.

| Entries | Was | Now |
|---|---|---|
| Lola M McLaine | Mary Florence Lambert | Mary Florence (Lambert) McClain (spouse of her listed father Henry Bascomb McClain) |
| W. E., T. T., S. D., J. L., S. A., E. A. Brewer | Minerva Angeline Daughdrill | Minerva Angeline (Daughdrill) Brewer (spouse of listed father Christopher Columbus Brewer) |
| Gelly, Gillie, Margaret, Reese Brewer; Peter and Jane Burner | Isabell Brewer | Isabell (McInnis) Brewer (spouse of listed father Osborn Brewer) |

**Left as they are (17), and why:**

- **Henry Brewer (about 1813):** his old tree parents include "Isabell Brewer," but Isabell was born about 1803 and married Osborn in 1824, so she cannot be his mother. His own source line calls the kinship POSSIBLE. Not relinked.
- **Sarah Ryerson (about 1824) → "George M Ryerson":** the George M. Ryerson in the tree was born 1821, so he cannot be her father. Probably a different person; needs a source.
- **Johannis (John) G. Ryerson → "Joris George Martenzen Ryerson Sr.":** this entry duplicates `johannisRyerson` (baptized 8 Aug 1694; that entry's parent is Joris Martensen Ryerson; death 1782 there, 1792 here). Relinking would give Joris two Johannis children. Needs a merge decision.
- **James Mitchell II → "James Mitchell *":** the parent line was removed in v9 as unsupported. The existing James Mitchell Sr. (about 1745–1781) cannot be a father born 1750.
- **William Ball (died 1729) → John Ball, Robart Ball:** no matching records ("John Carter Ball" b. 1806 is not him).
- **Truly not in the file:** Mary Harrison → Joseph Brooks; Mitchell Harrison → William Harrison and Hanah; Dorothea Elisabeth Boeck → Friedrich Andreas Jakob and Sophie Dorothea Marie Schönrock; Lucia Castro → Estanislao Castro and Tomasa Catana; Juan Victoriano → Teodoro Victoriano; Toribio Rodriguez → Librado Rodriguez; Jose Ramon de Refugio Duarte → Jose Duarte and Tea Jepis (the "Jose Ramon Duarte b. 1956" in the file is a different, later man). These are genuine gaps, not typos.

## Photographs and image leads

No authentic portrait of any priority ancestor was found that is clearly free to publish. What was checked:

- **Published portrait plates:** Baughman, *History of Huron County* (1909), vol. 2 (pages 65–66 Elias B. Mitchell; p. 75 Henry T. Graham, husband of Grace Ryerson; pp. 93–94 Price V. Ryerson) and Beers (1894) pp. 287–288 (George M. Ryerson) were read page by page: **text only, no portrait plates** for any of them.
- **Dennison and Piła pictures are context, not family photographs.**

| File in `research/images/` | What it is | Source and rights | Use |
|---|---|---|---|
| `dennison-prr-depot-2011.jpg` | Pennsylvania Railroad Depot, Dennison, Ohio (built 1873), photographed 18 Nov 2011, 1280 px | Wikimedia Commons "File:Pennsylvania_Railroad_Depot_and_Baggage_Room.jpg", by Nyttend, own work, released to the public domain by the author | Context for Gustav Boeck's family in Dennison. Modern photograph of a surviving building; not placed on the site |
| `pila-evangelical-church-ca1905.jpg` | Evangelical church, Piła (Schneidemühl), about 1905, 960 px | Wikimedia Commons "File:Pila, kosciol ewangelicki. ca 1905 (17580013).jpg", from the National Library of Poland (Polona item MTY4NDI5MjI), unknown author, public domain in country of origin | Context for Ewald and Frieda Boeck's birthplace. **Which parish the family belonged to is not established.** Not placed on the site |

Both are in `research/images/` only, as AGENTS.md allows for free-to-publish research images. **Nothing was added to the site or `assets/photos.js`**, because AGENTS.md asks Trevor before changing the site's pictures.

Leads that need Trevor's permission, an account, or a rights check are in `docs/PHOTO-INVENTORY.md` (Wave 2 section).

## Searches that found nothing

- Findable PD portraits of Gustav Boeck, Beck/Duarte/Tovar/Franc ancestors: none in Commons, the Library of Congress search results seen, or the two Huron County books.
- Peoplelegacy.net and the Library of Congress item pages returned 403/timeouts to the fetch tool; their content was seen only in search-result snippets, and is marked that way above.
