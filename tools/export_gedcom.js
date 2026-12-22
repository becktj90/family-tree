// Writes the PEOPLE data in index.html to a GEDCOM 5.5.1 file that other family-tree programs can import.
// Usage: node tools/export_gedcom.js [index.html] [research/family-tree.ged]
// Living people are exported with a birth year only: no month, day, place or source notes.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const src = fs.readFileSync(process.argv[2] || path.join(root, "index.html"), "utf8");
const out = process.argv[3] || path.join(root, "research", "family-tree.ged");

function readObject(name){
  const at = src.search(new RegExp("\\b(var|let|const)\\s+" + name + "\\s*="));
  if(at < 0) throw new Error(name + " not found");
  const start = src.indexOf("{", at);
  let depth = 0, quote = null, i = start;
  for(; i < src.length; i++){
    const c = src[i];
    if(quote){ if(c === "\\") i++; else if(c === quote) quote = null; continue; }
    if(c === '"' || c === "'" || c === "`") quote = c;
    else if(c === "{") depth++;
    else if(c === "}" && --depth === 0) break;
  }
  return Function("return (" + src.slice(start, i + 1) + ")")();
}

const P = readObject("PEOPLE"), ids = Object.keys(P);
const yearOf = s => { const m = String(s || "").match(/\b(1[5-9]\d\d|20\d\d)\b/); return m ? +m[1] : null; };
const isLiving = p => { const y = yearOf(p.born); return !p.died && y !== null && y > 1916; }; // same rule as the site
const MON = { january:"JAN", february:"FEB", march:"MAR", april:"APR", may:"MAY", june:"JUN", july:"JUL", august:"AUG", september:"SEP", october:"OCT", november:"NOV", december:"DEC" };

const lines = [];
// GEDCOM lines are limited to 255 characters, so long text continues on CONC lines, never split at a space.
function put(level, tag, text){
  let t = text == null ? "" : String(text).replace(/@/g, "@@"), first = true;
  do {
    let n = Math.min(t.length, 200);
    while(n < t.length && n > 1 && (t[n - 1] === " " || t[n] === " " || t[n - 1] === "@" || /[\uD800-\uDBFF]/.test(t[n - 1]))) n--;
    lines.push((first ? level + " " + tag : (level + 1) + " CONC") + (n ? " " + t.slice(0, n) : ""));
    t = t.slice(n); first = false;
  } while(t);
}
function simpleDate(t){
  let m;
  if((m = t.match(/^([A-Z][a-z]+) (\d{1,2}), (\d{4})$/)) && MON[m[1].toLowerCase()]) return m[2] + " " + MON[m[1].toLowerCase()] + " " + m[3];
  if((m = t.match(/^([A-Z][a-z]+) (\d{4})$/)) && MON[m[1].toLowerCase()]) return MON[m[1].toLowerCase()] + " " + m[2];
  return /^\d{4}$/.test(t) ? t : null;
}
function gedDate(t){
  let m, d;
  if((d = simpleDate(t))) return d;
  if((m = t.match(/^(About|Before|After|Probably) (.+)$/)) && (d = simpleDate(m[2]))) return { About:"ABT", Before:"BEF", After:"AFT", Probably:"EST" }[m[1]] + " " + d;
  if((m = t.match(/^Between (.+) and (.+)$/)) && simpleDate(m[2])){
    const a = simpleDate(m[1]) || simpleDate(m[1] + " " + yearOf(m[2]));
    if(a) return "BET " + a + " AND " + simpleDate(m[2]);
  }
  return null;
}
function event(tag, text, living){
  if(!text) return;
  if(living){ put(1, tag); put(2, "DATE", yearOf(text)); return; }
  const bare = text.replace(/\s*\([^)]*\)/g, "").trim();
  const cut = bare.match(/^(.*?),? (?:in|at) ([A-Z].*)$/);
  const when = cut ? cut[1] : bare, place = cut ? cut[2] : null, date = gedDate(when);
  put(1, tag);
  if(date) put(2, "DATE", date);
  if(place) put(2, "PLAC", place);
  if(!date || bare !== text) put(2, "NOTE", "As recorded on the site: " + text);
}

// Families: one for each set of parents, plus couples with no recorded child.
const fams = new Map();
function fam(parents){
  const key = parents.slice().sort().join("+");
  if(!fams.has(key)) fams.set(key, { id:"F" + (fams.size + 1), parents, children:[] });
  return fams.get(key);
}
for(const id of ids){ const ps = P[id].parents || []; if(ps.length) fam(ps).children.push(id); }
for(const id of ids) for(const s of P[id].spouses || []) fam([id, s]);
// GEDCOM marks the surname with slashes. "Esther (Ryerson) Roe" was born Ryerson; "Agnes (Nancy) Thompson" has a nickname.
const NICKNAMES = ["Nancy", "Dolly", "Polly", "Dora"];
const DOUBLE_SURNAMES = /^(.*) (Jimenez Hernandez|Soto Castro)$/;
function gedName(p){
  let n = p.name.replace(/,.*$/, "").replace(/ (of|the elder)\b.*$/, "").replace(/^Captain /, ""), suffix = "", m;
  if((m = n.match(/^(.*) ((?:Jr|Sr)\.|I{2,3})$/))){ n = m[1]; suffix = " " + m[2]; }
  if((m = n.match(/^(.*) \(([^)]+)\) (.+)$/)) && !NICKNAMES.includes(m[2])) return { name: m[1] + " /" + m[2] + "/" + suffix, married: m[1] + " /" + m[3] + "/" + suffix };
  m = n.match(DOUBLE_SURNAMES) || n.match(/^(.*?) ((?:(?:[Dd]e|[Vv]an|[Vv]on|[Dd]er) )*\S+)$/);
  return { name: m ? m[1] + " /" + m[2] + "/" + suffix : n + suffix };
}
const num = Object.fromEntries(ids.map((id, i) => [id, "I" + (i + 1)]));

put(0, "HEAD"); put(1, "SOUR", "family.beckify.com"); put(1, "GEDC"); put(2, "VERS", "5.5.1"); put(2, "FORM", "LINEAGE-LINKED"); put(1, "CHAR", "UTF-8");
lines.push("1 SUBM @S1@");
lines.push("0 @S1@ SUBM"); put(1, "NAME", "Our Family Tree");
for(const id of ids){
  const p = P[id], living = isLiving(p);
  lines.push("0 @" + num[id] + "@ INDI");
  const nm = gedName(p);
  put(1, "NAME", nm.name);
  if(nm.married){ put(1, "NAME", nm.married); put(2, "TYPE", "married"); }
  put(1, "SEX", p.female ? "F" : "M");
  event("BIRT", p.born, living); event("DEAT", p.died, false);
  if(!living){
    if(!p.born && p.short && /\d{4}/.test(p.short)) put(1, "NOTE", "Summary: " + p.short);
    if(/,| of | the elder|^Captain /.test(p.name)) put(1, "NOTE", "Shown on the site as: " + p.name);
    if(p.sources) for(const s of p.sources.split(" · ")) put(1, "NOTE", s);
  }
  for(const f of fams.values()){
    if(f.children.includes(id)) lines.push("1 FAMC @" + f.id + "@");
    if(f.parents.includes(id)) lines.push("1 FAMS @" + f.id + "@");
  }
}
for(const f of fams.values()){
  lines.push("0 @" + f.id + "@ FAM");
  for(const x of f.parents) lines.push("1 " + (P[x].female ? "WIFE" : "HUSB") + " @" + num[x] + "@");
  for(const x of f.children) lines.push("1 CHIL @" + num[x] + "@");
}
lines.push("0 TRLR");
fs.writeFileSync(out, "\uFEFF" + lines.join("\r\n") + "\r\n");
console.log(ids.length + " people, " + fams.size + " families, " + ids.filter(i => isLiving(P[i])).length + " living (birth year only)");
