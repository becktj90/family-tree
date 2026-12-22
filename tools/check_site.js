#!/usr/bin/env node
// check_site.js — compare the website's PEOPLE cards with the tree's people.json.
// Usage: node check_site.js path/to/index.html path/to/people.json
// Reads only. Prints a list of differences; fixes are a human call.
// No dependencies (Node 16+).
"use strict";
const fs = require("fs");
const [htmlPath, jsonPath] = process.argv.slice(2);
if (!htmlPath || !jsonPath) { console.error("usage: node check_site.js index.html people.json"); process.exit(2); }

const html = fs.readFileSync(htmlPath, "utf8");
const tree = JSON.parse(fs.readFileSync(jsonPath, "utf8"));

// Pull the PEOPLE = { ... } object literal out of the page, matching braces while skipping strings.
function extractObject(src, varName) {
  const at = src.search(new RegExp("\\b(var|let|const)\\s+" + varName + "\\s*="));
  if (at < 0) throw new Error(varName + " not found in page");
  let i = src.indexOf("{", at), depth = 0, q = null, esc = false;
  const start = i;
  for (; i < src.length; i++) {
    const c = src[i];
    if (q) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === "`") q = c;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) break;
  }
  return Function('"use strict"; return (' + src.slice(start, i + 1) + ");")();
}
const PEOPLE = extractObject(html, "PEOPLE");

const norm = s => (s || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/\(.*?\)|["“”]/g, " ").replace(/[^a-z ]/g, " ").split(/\s+/).filter(Boolean);
const years = s => ((s || "").match(/\b(1[5-9]\d\d|20\d\d)\b/g) || []);
const MON = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
function dayOf(s) {
  s = (s || "").toLowerCase();
  let m = s.match(/(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2}),?\s+(\d{4})/);
  if (m) return [m[3], MON.indexOf(m[1].slice(0, 3)) + 1, +m[2]].join("-");
  m = s.match(/(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{4})/);
  if (m) return [m[3], MON.indexOf(m[2]) + 1, +m[1]].join("-");
  return null;
}
// Every full day-month-year date in a text, either order ("March 4, 1980" or "4 Mar 1980").
function allDays(s) {
  s = (s || "").toLowerCase(); const found = [];
  for (const m of s.matchAll(/(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2}),?\s+(\d{4})/g))
    found.push([m[3], MON.indexOf(m[1].slice(0, 3)) + 1, +m[2]].join("-"));
  for (const m of s.matchAll(/(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{4})/g))
    found.push([m[3], MON.indexOf(m[2]) + 1, +m[1]].join("-"));
  return found;
}
const placeOf = s => { s = s || ""; const i = s.indexOf(" in "); return i < 0 ? "" : s.slice(i + 4).split(",")[0].trim().toLowerCase(); };

// Site card id -> exact tree name, for people whose names differ on purpose.
// Add to this list when a card is renamed; an ambiguous name is reported, never guessed.
const ALIASES = {
  maryMcClain: "Mary Florence Lambert",
  harriettCochran: 'Harriet (Cowart) Cochran',
  corneliaJoy: "Cornelia Joy Mitchell",
  minervaBrewer: "Minerva Angeline (Daughdrill) Brewer",
  helen: "Helen Beck",
  saraRaquel: "Sara Raquel Beck",
  sallyPerry: 'Sarah Catherine “Sally” Perry',
  mandoraBarker: "Mandora (Dora) Barker",
  manuelLoredo: "Manuel Loredo", // in the tree from v12 on
  johnDaughdrill: { name: "John Daughdrill", birthYear: "1817" },
  johnDaughdrillSr: { name: "John Daughdrill Sr.", birthYear: "1779" },
  jamesMitchell: { name: "James Mitchell", birthYear: "1773" },
  williamBall: { name: "William Ball", birthYear: "1760" },
  williamDanielBall: { name: "William Daniel Ball", birthYear: "1860" },
};

let loose = false;
function findTree(id, p) {
  loose = false;
  const a = ALIASES[id];
  if (a) {
    const name = typeof a === "string" ? a : a.name;
    let c = tree.filter(t => t.name === name);
    if (a.birthYear) c = c.filter(t => years(t.birth)[0] === a.birthYear || (t.birth || "").includes(a.birthYear));
    return c;
  }
  const key = norm(p.name).join(" ");
  let c = tree.filter(t => norm(t.name).join(" ") === key);
  if (!c.length) {
    loose = true;
    const w = norm(p.name);
    c = tree.filter(t => { const v = norm(t.name); return v.length && v[0] === w[0] && v[v.length - 1] === w[w.length - 1]; });
  }
  return c;
}

const out = { review: [], loose: [], unmatched: [], ambiguous: [], dates: [], places: [], parents: [], privacy: [] };
for (const [id, p] of Object.entries(PEOPLE)) {
  // Privacy: no death recorded and born after 1916 -> the card may show a year only.
  const living = !p.died && years(p.born).some(y => +y > 1916);
  if (living && dayOf(p.born)) out.privacy.push(`${id} (${p.name}): living, but the card shows a full birth date "${p.born}"`);
  if (living) {
    // A full date in the birth year is treated as a birth date and fails the check;
    // other full dates (a marriage, a census) are listed for a person to review.
    const by = years(p.born)[0];
    for (const d of allDays(p.sources)) {
      if (d.slice(0, 4) === by) out.privacy.push(`${id} (${p.name}): living, and its sources text shows a full date in the birth year (${d})`);
      else if (+d.slice(0, 4) > 1916) out.review.push(`${id} (${p.name}): living; sources text shows ${d} — fine if it is not a birth date`);
    }
  }

  const c = findTree(id, p);
  if (!c.length) { out.unmatched.push(`${id} (${p.name})`); continue; }
  if (c.length > 1) { out.ambiguous.push(`${id} (${p.name}) -> ${c.map(t => t.name + " b. " + t.birth).join(" | ")}`); continue; }
  const t = c[0];
  if (loose) out.loose.push(`${id} (${p.name}) -> "${t.name}" (first and last name only; confirm, or add to ALIASES)`);
  for (const [tf, sf] of [["birth", "born"], ["death", "died"]]) {
    const sv = p[sf] || "", tv = t[tf] || "";
    const sy = years(sv), ty = years(tv), sd = dayOf(sv), td = dayOf(tv);
    if (sy.length && ty.length && !sy.includes(ty[0])) out.dates.push(`${id} ${sf}: site "${sv}"  tree "${tv}"`);
    else if (sd && td && sd !== td) out.dates.push(`${id} ${sf} day: site "${sv}"  tree "${tv}"`);
    else if (!sv && tv && !living) out.dates.push(`${id} ${sf}: site blank  tree "${tv}"`);
  }
  const tp = (t.deathplace || "").split(",")[0].trim().toLowerCase(), sp = placeOf(p.died);
  if (tp && sp && !tp.includes(sp) && !sp.includes(tp)) out.places.push(`${id} death place: site "${sp}"  tree "${t.deathplace}"`);
  if (!(p.parents || []).length && (t.parents || []).length) out.parents.push(`${id} (${p.name}): no parents on the site; tree has ${t.parents.join(" & ")}`);
}

const titles = {
  privacy: "PRIVACY (fix before publishing)", review: "Full dates on living people's cards (check they are not birth dates)", dates: "Date differences", places: "Death-place differences",
  parents: "Parents in the tree but not on the site (may be deliberate)", ambiguous: "Ambiguous names (add to ALIASES)",
  unmatched: "Site cards with no tree match (add to ALIASES)",
  loose: "Loose name matches (check these are the same person)",
};
console.log(`Site cards: ${Object.keys(PEOPLE).length}   Tree people: ${tree.length}`);
for (const k of Object.keys(titles)) {
  console.log(`\n== ${titles[k]}: ${out[k].length}`);
  out[k].forEach(x => console.log("  " + x));
}
process.exit(out.privacy.length ? 1 : 0);
