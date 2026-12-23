/* Our Family Tree: how the page behaves.
   The people and families themselves live in index.html (PEOPLE, LINE_OF, LINES).
   Every person and family has an address of its own: #person-gustav, #family-tovar. */
(function(){
"use strict";

/* ---------- The families ----------
   order   where the thread sits in the drawing, top to bottom (families that marry sit side by side)
   from    which part of the world the thread's color stands for
   sub     one line about the family */
var FAMILIES = {
  ryerson:   { label:"Ryerson",            from:"britain", sub:"From Holland in the 1600s, among New York’s first settlers" },
  mitchell:  { label:"Mitchell & Place",   from:"britain", sub:"Colonial families of New England and New York, then Ohio" },
  beck:      { label:"Beck / Boeck",       from:"german",  sub:"From Prussia to Ohio in the 1880s" },
  franc:     { label:"Franc / Frank",      from:"german",  sub:"From Germany in 1770, a boy of 16" },
  brown:     { label:"Brown",              from:"america", sub:"Pennsylvania and Illinois to Kansas, then California" },
  givens:    { label:"Givens",             from:"america", sub:"Maude’s adoptive family, pioneers of Missouri" },
  mcclain:   { label:"McClain",            from:"america", sub:"Georgia and Alabama to Arkansas, then California" },
  cochran:   { label:"Cochran",            from:"america", sub:"From South Carolina to Mississippi" },
  mcinnis:   { label:"McInnis & McIntosh", from:"britain", sub:"From Scotland to Mississippi" },
  brewer:    { label:"Brewer",             from:"america", sub:"Mississippi, and a Civil War soldier’s line" },
  daughdrill:{ label:"Daughdrill",         from:"america", sub:"Mississippi, the “Uncle Jackie” family" },
  ball:      { label:"Ball",               from:"america", sub:"From Georgia to Mississippi in 1811" },
  soto:      { label:"Soto",               from:"mexico",  sub:"Guanajuato and the Texas border, still being traced" },
  loredo:    { label:"Loredo",             from:"mexico",  sub:"Guanajuato, San Luis Potosí, and the Texas border" },
  tovar:     { label:"Tovar",              from:"mexico",  sub:"From San Luis Potosí and Tula to the Texas border" },
  duarte:    { label:"Duarte",             from:"mexico",  sub:"San José del Cabo, Baja California Sur" }
};
Object.keys(LINES).forEach(function(k){
  if(!FAMILIES[k]) FAMILIES[k] = { label:k.charAt(0).toUpperCase() + k.slice(1), from:"america", sub:"" };
});
Object.keys(FAMILIES).forEach(function(k){ if(!LINES[k]) delete FAMILIES[k]; });
var ORDER = Object.keys(FAMILIES);
var ALPHA = ORDER.slice().sort(function(a, b){ return FAMILIES[a].label.localeCompare(FAMILIES[b].label); });

/* The couples who joined two families. The year is worked out from their first child in the tree. */
var COUPLES = [
  ["mcinnis","brewer","isabellBrewer","osbornBrewer"], ["franc","brown","lauraBrown","edgarBrown"],
  ["brewer","daughdrill","christopherBrewer","minervaBrewer"], ["ryerson","mitchell","catherine","freeman"],
  ["brown","givens","johnBrownSr","maudeGivens"], ["brewer","ball","johnRBrewer","francisBrewer"],
  ["mitchell","beck","corneliaJoy","charles"], ["soto","loredo","macariaSoto","quirinoLoredo"],
  ["brown","mcclain","john","ruby"], ["loredo","tovar","mercedesLoredo","raulTovar"],
  ["beck","brown","phillip","helen"], ["cochran","brewer","aubreyRayCochran","marshaBrewer"],
  ["beck","cochran","timothy","kymberley"], ["tovar","duarte","marthaTovar","joseDuarte"],
  ["beck","duarte","trevor","saraRaquel"]
];

/* ---------- Small helpers ---------- */
function $(id){ return document.getElementById(id); }
function all(sel, root){ return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
function esc(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]; }); }
function fold(s){ return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").toLowerCase(); }
function known(ids){ return (ids || []).filter(function(id){ return PEOPLE[id]; }); }
function yearOf(text){ var m = (text || "").match(/(1[5-9]\d\d|20\d\d)/); return m ? +m[1] : null; }
function firstName(id){ return PEOPLE[id].name.split(" ")[0]; }
function lastName(name){
  var w = name.replace(/\(.*?\)/g, "").replace(/,?\s+(Sr|Jr)\.?$/, "").trim().split(/\s+/);
  return w[w.length - 1];
}
function calm(){ return matchMedia("(prefers-reduced-motion: reduce)").matches; }
function joinNames(list){ return list.length < 2 ? list.join("") : list.slice(0, -1).join(", ") + " and " + list[list.length - 1]; }

/* Living = born after 1916 with no death recorded (the same rule as tools/check_site.js). */
function isLiving(p){ var y = yearOf(p.born); return !p.died && y !== null && y > 1916; }
/* "Married 1717" or "Died by March 1732" is not a birth, so only birth or baptism summaries count. */
function birthEvent(p){
  var y = yearOf(p.born); if(y) return { y:y, w:"born" };
  var s = p.short || ""; y = yearOf(s); if(!y) return null;
  if(/^Baptized /.test(s)) return { y:y, w:"baptized" };
  return /^(Born |About |Probably )*(1[5-9]\d\d|20\d\d)( –|$)/i.test(s) ? { y:y, w:"born" } : null;
}
function deathEvent(p){
  var d = p.died || "", years = d.split(", in ")[0].match(/(1[5-9]\d\d|20\d\d)/g); if(!years) return null;
  if(/^(Before|Between) /.test(d)) return { y:+years[years.length - 1], w:"died by then" };
  return { y:+years[0], w:/^After /.test(d) ? "died after this year" : "died" };
}
function placeIn(text){ return text && text.indexOf(", in ") !== -1 ? text.split(", in ")[1] : ""; }

function lineOf(id){ return LINE_OF[id] || lastName(PEOPLE[id].name) + " line"; }
function familiesOf(id){
  var name = fold(lineOf(id));
  var list = ORDER.filter(function(k){ return LINES[k].people.indexOf(id) !== -1; });
  var own = ORDER.filter(function(k){ return name.indexOf(fold(FAMILIES[k].label).split(" ")[0]) !== -1; });
  own.forEach(function(k){ if(list.indexOf(k) === -1) list.push(k); });
  return list.sort(function(a, b){ return (own.indexOf(b) !== -1) - (own.indexOf(a) !== -1); });
}
function toneOf(id){ var f = familiesOf(id)[0]; return f ? "from-" + FAMILIES[f].from : "from-none"; }

var DESC_OVERRIDE = {
  martinSchuckar:"Probable father of Henriette Schuckar",
  dorotheaAndres:"Probable mother of Henriette Schuckar",
  isaacGivens:"Adoptive father of Maude (probable)",
  katieRoseberry:"Adoptive mother of Maude (probable)",
  maudeGivens:"Adopted daughter of Isaac and Katie (probable)"
};
function describe(id){
  if(DESC_OVERRIDE[id]) return DESC_OVERRIDE[id];
  var p = PEOPLE[id], kids = known(p.children), par = known(p.parents), sp = known(p.spouses);
  if(kids.length){
    var names = kids.slice(0, 3).map(firstName);
    if(kids.length > 3) names.push((kids.length - 3) + " more");
    return (p.female ? "Mother" : "Father") + " of " + joinNames(names);
  }
  if(par.length) return (p.female ? "Daughter" : "Son") + " of " + joinNames(par.map(function(x){ return PEOPLE[x].name; }));
  if(sp.length) return "Married to " + PEOPLE[sp[0]].name;
  return "";
}

/* ---------- The threads drawing ---------- */
var joins = COUPLES.filter(function(c){ return FAMILIES[c[0]] && FAMILIES[c[1]] && PEOPLE[c[2]] && PEOPLE[c[3]]; }).map(function(c){
  var years = known(PEOPLE[c[2]].children).filter(function(k){ return (PEOPLE[c[3]].children || []).indexOf(k) !== -1; })
    .map(function(k){ var b = birthEvent(PEOPLE[k]); return b && b.y; }).filter(Boolean);
  return { a:c[0], b:c[1], p:c[2], q:c[3], year:years.length ? Math.min.apply(null, years) : null };
}).filter(function(j){ return j.year; }).sort(function(x, y){ return x.year - y.year; });

var began = {};
ORDER.forEach(function(k){
  var ys = known(LINES[k].people).map(function(id){ var b = birthEvent(PEOPLE[id]); return b && b.y; }).filter(Boolean);
  began[k] = ys.length ? Math.min.apply(null, ys) : null;
});

function threadCaption(k){
  var f = FAMILIES[k], j = joins.filter(function(j){ return j.a === k || j.b === k; })[0];
  var s = "<strong>" + esc(f.label) + "</strong> " + esc(f.sub) + ".";
  if(began[k]) s += " First dated birth: " + began[k] + ".";
  if(j) s += " Met the " + esc(FAMILIES[j.a === k ? j.b : j.a].label) + " thread through " + esc(PEOPLE[j.p].name) + " and " + esc(PEOPLE[j.q].name) + ".";
  return s;
}
function knotCaption(j){
  return "<strong>" + esc(PEOPLE[j.p].name) + " and " + esc(PEOPLE[j.q].name) + "</strong> joined the " + esc(FAMILIES[j.a].label) + " and " + esc(FAMILIES[j.b].label) +
    " threads. Their first child in the tree was born in " + j.year + ".";
}
var THREAD_HELP = "Each thread is a family. Threads meet where a couple from two families had their first child in the tree. A dotted thread is the time before a family’s first dated birth.";

/* opts.only: draw one family bright and the rest quiet, without the names (used on a family's page) */
function drawThreads(box, opts){
  opts = opts || {};
  var rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  var W = box.clientWidth; if(!W) return;
  var small = W < 760, only = opts.only;
  var labelW = only ? 0 : small ? Math.min(W * .5, rem * 8.3) : rem * 10.2;
  var row = only ? 13 : Math.max(small ? 44 : 40, rem * 1.95);
  var top = small || only ? 10 : 44, H = top + row * ORDER.length + 10;
  var gap = only ? 4 : small ? 4.6 : 6.5, thick = only ? 2.4 : small ? 3 : 4;
  var x0 = labelW + (only ? 0 : 10), x1 = W;

  /* Across: years on a wide screen, one step per marriage on a narrow one. */
  var level = {}, depth = 0;
  function timeX(y){
    var t = y <= 1880 ? .27 * (Math.max(y, 1750) - 1750) / 130 : .27 + .66 * (y - 1880) / 140;
    return x0 + t * (x1 - x0);
  }
  var state = {}, paths = {}, knots = [];
  ORDER.forEach(function(k, i){ state[k] = { members:[k], y:top + row * (i + .5), x:x0, level:0 }; });
  joins.forEach(function(j){
    var A = state[j.a], B = state[j.b]; if(A === B) return;
    j.level = Math.max(A.level, B.level) + 1; depth = Math.max(depth, j.level);
    var m = { members:A.members.concat(B.members).sort(function(p, q){ return ORDER.indexOf(p) - ORDER.indexOf(q); }), level:j.level };
    m.members.forEach(function(k){ state[k] = m; });
  });
  ORDER.forEach(function(k, i){ state[k] = { members:[k], y:top + row * (i + .5), x:x0 }; paths[k] = [[x0, state[k].y]]; });
  function offs(n, i){ return (i - (n - 1) / 2) * gap; }
  joins.forEach(function(j){
    var A = state[j.a], B = state[j.b]; if(A === B) return;
    var x = small && !only ? x0 + (j.level / (depth + .7)) * (x1 - x0) : timeX(j.year);
    var members = A.members.concat(B.members).sort(function(p, q){ return ORDER.indexOf(p) - ORDER.indexOf(q); });
    var y = (A.y * A.members.length + B.y * B.members.length) / members.length;
    [A, B].forEach(function(S){
      var bend = Math.min(small ? 46 : 110, (x - S.x) * .94);
      S.members.forEach(function(k){
        paths[k].push([x - bend, S.y + offs(S.members.length, S.members.indexOf(k))]);
        paths[k].push([x, y + offs(members.length, members.indexOf(k))]);
      });
    });
    var m = { members:members, y:y, x:x };
    members.forEach(function(k){ state[k] = m; });
    knots.push({ j:j, x:x, y:y, h:members.length * gap });
  });
  var svg = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '" aria-hidden="true">';
  if(!small && !only) [1800, 1850, 1900, 1950, 2000].forEach(function(y){
    var x = timeX(y);
    svg += '<line class="tick" x1="' + x + '" x2="' + x + '" y1="30" y2="' + H + '"/><text class="year" x="' + x + '" y="20" text-anchor="middle">' + y + "</text>";
  });
  ORDER.forEach(function(k){
    var pts = paths[k], d = "M" + pts[0][0] + " " + pts[0][1];
    for(var i = 1; i < pts.length; i++){
      var a = pts[i - 1], b = pts[i];
      d += Math.abs(a[1] - b[1]) < .01 ? "L" + b[0] + " " + b[1]
        : "C" + (a[0] + b[0]) / 2 + " " + a[1] + " " + (a[0] + b[0]) / 2 + " " + b[1] + " " + b[0] + " " + b[1];
    }
    d += "L" + x1 + " " + pts[pts.length - 1][1];
    var cls = "thread from-" + FAMILIES[k].from + (only ? (k === only ? " lit" : " dim") : "");
    /* dotted until the first dated birth */
    var sure = !began[k] || began[k] <= 1750 || (small && !only) ? x0 : Math.min(timeX(began[k]), pts.length > 1 ? pts[1][0] : x1);
    svg += '<g class="' + cls + '" data-k="' + k + '">';
    if(sure > x0 + 8){
      svg += '<path class="before" stroke-width="' + thick + '" d="M' + (x0 + thick) + " " + pts[0][1] + "L" + sure + " " + pts[0][1] + '"/>';
      d = "M" + sure + " " + pts[0][1] + d.slice(d.search(/[LC]/));
    }
    svg += '<path class="line" stroke-width="' + (only && k === only ? 5 : thick) + '" d="' + d + '"/>';
    if(!only) svg += '<path class="hit" d="' + d + '"/>';
    svg += "</g>";
  });
  svg += "</svg>";
  var html = svg;
  if(!only){
    ORDER.forEach(function(k, i){
      html += '<a class="tlabel" data-k="' + k + '" href="#family-' + k + '" style="top:' + (top + row * i) + "px;height:" + row + "px;width:" + labelW + 'px"><span>' + esc(FAMILIES[k].label) + "</span></a>";
    });
    if(!small) knots.forEach(function(n, i){
      html += '<a class="knot" data-j="' + i + '" href="#person-' + n.j.p + '" style="left:' + n.x + "px;top:" + n.y + "px;height:" + (n.h + 12) + 'px" aria-label="' + esc(PEOPLE[n.j.p].name + " and " + PEOPLE[n.j.q].name + ", " + n.j.year) + '"></a>';
    });
  }
  box.innerHTML = '<div class="canvas" style="height:' + H + 'px">' + html + "</div>" + (only ? "" : '<p class="tcaption" aria-live="polite">' + THREAD_HELP + "</p>");
  if(only) return;
  var cap = box.querySelector(".tcaption"), canvas = box.querySelector(".canvas");
  function light(keys, text){
    canvas.classList.toggle("choosing", !!keys);
    all("[data-k]", canvas).forEach(function(el){ el.classList.toggle("lit", !!keys && keys.indexOf(el.getAttribute("data-k")) !== -1); });
    cap.innerHTML = text || THREAD_HELP;
  }
  all("[data-k]", canvas).forEach(function(el){
    var k = el.getAttribute("data-k");
    el.addEventListener("pointerenter", function(e){ if(e.pointerType === "mouse") light([k], threadCaption(k)); });
    if(el.tagName === "A") el.addEventListener("focus", function(){ light([k], threadCaption(k)); });
    else el.addEventListener("click", function(){ go("family-" + k); });
  });
  all(".knot", canvas).forEach(function(el){
    var j = knots[+el.getAttribute("data-j")].j, show = function(){ light([j.a, j.b], knotCaption(j)); };
    el.addEventListener("pointerenter", show); el.addEventListener("focus", show);
  });
  canvas.addEventListener("pointerleave", function(){ light(null); });
  canvas.addEventListener("focusout", function(e){ if(!canvas.contains(e.relatedTarget)) light(null); });
}

/* ---------- A person's page ---------- */
var PLACE_PICS = [
  { keys:["Konitz"], src:"assets/scene-konitz.webp" },
  { keys:["Kolmar","Chodzie"], src:"assets/img-09.jpg" },
  { keys:["Dennison"], src:"assets/img-14.jpg" },
  { keys:["Elyria"], src:"assets/img-15.jpg" }, { keys:["Dinuba"], src:"assets/img-16.jpg" },
  { keys:["Emporia"], src:"assets/img-17.jpg" }, { keys:["Cave Springs","Benton County, Ark"], src:"assets/img-18.jpg" },
  { keys:["Matamoros"], src:"assets/scene-matamoros.webp" }, { keys:["San José del Cabo"], src:"assets/scene-sanjose.webp" },
  { keys:["Guadalcázar"], src:"assets/scene-guadalcazar.webp" }, { keys:["Tula, Tamaulipas"], src:"assets/scene-tula.webp" },
  { keys:["Lamesa"], src:"assets/scene-lamesa.webp" }, { keys:["Pequea"], src:"assets/scene-pequea.webp" },
  { keys:["Cárdenas"], src:"assets/scene-cardenas.webp" }, { keys:["Göllheim","Dreisen"], src:"assets/scene-gollheim.webp" },
  { keys:["Greene County, Miss"], src:"assets/scene-greene.webp" }, { keys:["Bracken County"], src:"assets/scene-bracken.webp" }
];
function probableSchuckar(id){ return id === "martinSchuckar" || id === "dorotheaAndres"; }
function card(id, role, me){
  if(role && !me && probableSchuckar(id)) role = "Probable " + role.toLowerCase();
  var p = PEOPLE[id];
  var inner = (role ? '<span class="role">' + esc(role) + "</span>" : "") + '<span class="pname">' + esc(p.name) + '</span><span class="pdates">' + esc(p.short) + "</span>";
  return me ? '<div class="pcard me ' + toneOf(id) + '" aria-current="true">' + inner + "</div>" : '<a class="pcard ' + toneOf(id) + '" href="#person-' + id + '">' + inner + "</a>";
}
function parentsOf(id){
  var ps = known(PEOPLE[id].parents);
  return { f:ps.filter(function(x){ return !PEOPLE[x].female; })[0], m:ps.filter(function(x){ return PEOPLE[x].female; })[0] };
}
function kinChart(id){
  var p = PEOPLE[id], pa = parentsOf(id), h = '<div class="kin">';
  if(pa.f || pa.m){
    h += '<div class="up">';
    [["f","Father"],["m","Mother"]].forEach(function(s){
      var par = pa[s[0]];
      h += '<div class="side">';
      if(par){
        var g = parentsOf(par);
        if(g.f || g.m) h += '<div class="grand">' + (g.f ? card(g.f, "Grandfather") : "") + (g.m ? card(g.m, "Grandmother") : "") + "</div>";
        h += card(par, s[1]);
      } else h += '<p class="unknown">' + s[1] + " not recorded yet</p>";
      h += "</div>";
    });
    h += "</div>";
  } else h += '<div class="up none"><p class="unknown">Parents not recorded yet</p></div>';
  var sp = known(p.spouses), kids = known(p.children);
  h += '<div class="couple">' + card(id, "", true) + sp.map(function(s){ return card(s, PEOPLE[s].female ? "Wife" : "Husband"); }).join("") + "</div>";
  var left = kids.slice(), groups = [];
  sp.forEach(function(s){
    var g = left.filter(function(k){ return (PEOPLE[k].parents || []).indexOf(s) !== -1; });
    left = left.filter(function(k){ return g.indexOf(k) === -1; });
    if(g.length) groups.push({ t:sp.length > 1 ? "Children with " + PEOPLE[s].name : "Children", k:g });
  });
  if(left.length) groups.push({ t:groups.length ? "Other children" : "Children", k:left });
  groups.forEach(function(g){
    h += '<div class="down"><h2>' + esc(g.t) + '</h2><div class="kids">' + g.k.map(function(k){ return card(k); }).join("") + "</div></div>";
  });
  var sibs = [];
  known(p.parents).forEach(function(x){ known(PEOPLE[x].children).forEach(function(c){ if(c !== id && sibs.indexOf(c) === -1) sibs.push(c); }); });
  if(sibs.length) h += '<div class="down apart"><h2>Brothers and sisters</h2><div class="kids">' + sibs.map(function(k){ return card(k); }).join("") + "</div></div>";
  return h + "</div>";
}
/* Everyone behind this person, as far back as the tree goes. */
function ancestors(id, gen, seen){
  if(seen.indexOf(id) !== -1) return "";
  var pa = parentsOf(id), list = [pa.f, pa.m].filter(Boolean);
  if(!list.length) return "";
  return "<ul>" + list.map(function(x){
    return '<li class="' + toneOf(x) + '"><a href="#person-' + x + '">' + esc(PEOPLE[x].name) + "</a> <span>" + esc(PEOPLE[x].short) + (probableSchuckar(x) ? " · Probable link" : "") + "</span>" + ancestors(x, gen + 1, seen.concat(id)) + "</li>";
  }).join("") + "</ul>";
}
function depthOf(id, seen){
  if(seen.indexOf(id) !== -1) return 0;
  var ps = known(PEOPLE[id].parents);
  return ps.length ? 1 + Math.max.apply(null, ps.map(function(x){ return depthOf(x, seen.concat(id)); })) : 0;
}
// See research/round-7-report.md, section 7. No member images are embedded.
var familyAlbums = [
  [["walterMcClain"], "Walter McClain in a studio portrait", "https://www.ancestry.com/mediaui-viewer/collection/1030/tree/10259395/person/412792557922/media/fabd1792-b969-4e9e-b062-3ecc99f7a597"],
  [["walterMcClain"], "Walter with a woman and a baby. Their names are uncertain.", "https://www.ancestry.com/mediaui-viewer/collection/1030/tree/10259395/person/412792557922/media/7d940a9d-3b77-4f49-9277-732eaba2850a"],
  [["josephMcClain", "louizaMcClain"], "Possibly Joseph and Louisa McClain with six grown children. The group is unlabeled.", "https://www.ancestry.com/mediaui-viewer/collection/1030/tree/10259395/person/412792557598/media/eed54199-d17f-49d7-804a-49e5fa4e53bc"],
  [["martinMaxson"], "Martin Maxson in a rocking chair, about 1885", "https://www.ancestry.com/mediaui-viewer/collection/1030/tree/43590172/person/12678564262/media/f556efc4-c7c0-43ae-ba93-47029eb5eb98"],
  [["edgarBrown", "lauraBrown"], "Edgar and Laura Brown in the studio", "https://www.ancestry.com/mediaui-viewer/collection/1030/tree/166399449/person/252162480132/media/86819d1d-dd8a-4a6f-8f38-8c0256f1f3d8"],
  [["edgarBrown", "lauraBrown"], "Edgar and Laura with four children and a horse outside a brick house", "https://www.ancestry.com/mediaui-viewer/collection/1030/tree/119279658/person/182014939323/media/44335e58-ab8f-471e-9257-4bec5470ce1d"],
  [["maudeGivens"], "Maude among six women in Kidder, Missouri, October 1955", "https://www.ancestry.com/mediaui-viewer/collection/1030/tree/12595213/person/-223650881/media/995648bb-d545-4194-b959-e5024a266562"],
  [["george"], "Portrait attributed to George M. Ryerson", "https://www.ancestry.com/mediaui-viewer/collection/1030/tree/90436202/person/200081640500/media/cfdecf18-fc68-485c-92f8-4f6c96f7b521"],
  [["henryAugustusBall"], "Attributed to Henry Augustus Ball, holding a baby on a porch. The original source is unknown.", "https://www.ancestry.com/mediaui-viewer/collection/1030/tree/112427594/person/420102019822/media/1bc3d1cc-6376-4322-a38e-b2dad1df1b1d"],
  [["williamDanielBall", "cynthiaNelson"], "William and Cynthia Ball together, with a handwritten caption", "https://www.ancestry.com/mediaui-viewer/collection/1030/tree/186049322/person/402433027153/media/48792bb1-36aa-45a7-9ced-ae606f7099a7"],
  [["guadalupeTovar"], "Guadalupe Tovar · Portrait 1", "https://www.ancestry.com/mediaui-viewer/collection/1030/tree/109208903/person/290073969991/media/061f8f52-feea-4e80-9cf3-6384035962b9"],
  [["guadalupeTovar"], "Guadalupe Tovar · Portrait 2", "https://www.ancestry.com/mediaui-viewer/collection/1030/tree/109208903/person/290073969991/media/e54ae24d-e987-403d-b500-ec5823f85e08"],
  [["guadalupeTovar"], "Guadalupe Tovar · Portrait 3", "https://www.ancestry.com/mediaui-viewer/collection/1030/tree/109208903/person/290073969991/media/b17118bf-fef6-428e-8f1b-7ea31c08fc06"]
];
function portraitsFor(id){
  const photos = pictures.filter(p => p.subject === id || (p.also || []).includes(id));
  const links = familyAlbums.filter(entry => entry[0].includes(id));
  if(!photos.length && !links.length) return "";
  let h = '<section class="places"><h2>' + (photos.every(p => p.place) ? "Family places" : "Family portraits") + '</h2>';
  if(photos.length) h += '<div class="gallery">'+photos.map(picButton).join("")+'</div>';
  if(links.length) h += '<p>Shared on Ancestry by other families. A sign-in or membership may be required.</p><ul class="sources">'+
    links.map(entry => '<li><a href="'+entry[2]+'" target="_blank" rel="noopener noreferrer">'+esc(entry[1])+'</a></li>').join("")+'</ul>';
  return h+'</section>';
}
function renderPerson(id){
  var p = PEOPLE[id], fams = familiesOf(id), d = describe(id);
  var h = '<header class="person-head ' + toneOf(id) + '"><h1>' + esc(p.name) + "</h1>" +
    (p.fullName ? '<p class="fullname">Full name: ' + esc(p.fullName) + "</p>" : "") +
    '<p class="years">' + esc(p.short) + "</p>" + (d ? '<p class="desc">' + esc(d) + "</p>" : "") + "</header>" + '<p class="actions"><a class="btn" href="#tree-' + id + '">See ' + esc(firstName(id)) + ' in the family tree</a></p>' + fieldLinks(id, false) + portraitsFor(id) + kinChart(id);
  h += '<div class="record"><section><h2>What the records say</h2><dl>' +
    "<dt>Born</dt><dd>" + esc(p.born || "Not recorded") + "</dd>" +
    "<dt>Died</dt><dd>" + esc(p.died || (isLiving(p) ? "Living, so only the birth year is shown" : "Not recorded")) + "</dd>" +
    "<dt>Family line</dt><dd>" + esc(lineOf(id)) + (fams.length ? '<span class="famlinks">' + fams.map(function(k){ return '<a href="#family-' + k + '">' + esc(FAMILIES[k].label) + " story</a>"; }).join("") + "</span>" : "") + "</dd></dl>" +
    "<h2>Sources</h2>";
  var mine = papers.filter(function(r){ return r.people.indexOf(id) !== -1; });
  var sources = (p.sources ? p.sources.split(" · ") : []).concat(mine.map(function(r){ return r.kept; }));
  h += sources.length ? '<ul class="sources">' + sources.map(function(s){ return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>"
    : "<p>Not yet verified. This comes from the family’s own account, and no record has been checked for it.</p>";
  h += "</section>";
  var ev = [], b = birthEvent(p), de = deathEvent(p), bp = placeIn(p.born), dp = placeIn(p.died);
  if(b) ev.push([b.y, (b.w === "born" ? "Born" : "Baptized") + (bp ? " in " + bp : "")]);
  known(p.children).forEach(function(c){ var e = birthEvent(PEOPLE[c]); if(e) ev.push([e.y, PEOPLE[c].name + " is " + e.w]); });
  if(de) ev.push([de.y, de.w.charAt(0).toUpperCase() + de.w.slice(1) + (dp ? " in " + dp : "")]);
  ev.sort(function(x, y){ return x[0] - y[0]; });
  if(ev.length > 1) h += '<section><h2>A life, year by year</h2><ol class="life">' + ev.map(function(e){ return "<li><b>" + e[0] + "</b><span>" + esc(e[1]) + "</span></li>"; }).join("") + "</ol></section>";
  h += "</div>";
  if(mine.length) h += '<section class="places"><h2>' + esc(firstName(id)) + ' in the old records</h2><div class="slips">' + mine.map(slip).join("") + "</div></section>";
  var hay = (p.born || "") + " " + (p.died || "");
  var pics = PLACE_PICS.filter(function(x){ return x.keys.some(function(k){ return hay.indexOf(k) !== -1; }); })
    .map(function(x){ return pictures.filter(function(y){ return y.src === x.src; })[0]; }).filter(Boolean).slice(0, 3);
  if(pics.length) h += '<section class="places"><h2>Pictures of their places</h2><div class="gallery">' + pics.map(picButton).join("") + "</div></section>";
  if(depthOf(id, []) > 2) h += '<section class="ancestors"><h2>Everyone behind ' + esc(firstName(id)) + "</h2><p>Parents, then their parents, as far back as the tree goes.</p>" + ancestors(id, 1, []) + "</section>";
  $("person").innerHTML = h;
}

/* ---------- Everyone, A to Z ---------- */
/* A quoted place (for example, "Johannes Franck of ‘Illem’") is not a
   surname: index him under Franck rather than a quotation-mark bucket. */
function indexSurname(name){
  var bare = name.replace(/\s+(?:of|from)\s+(?:[“"‘][^”"’]+[”"’]|\S+)\s*$/i, "");
  return lastName(bare);
}
var index = Object.keys(PEOPLE).map(function(id){
  var p = PEOPLE[id], maiden = known(p.parents).filter(function(x){ return !PEOPLE[x].female; }).map(function(x){ return lastName(PEOPLE[x].name); }).join(" ");
  return { id:id, last:indexSurname(p.name), name:p.name, hay:fold([p.name, p.fullName || "", maiden, lineOf(id), p.died ? p.born : "", p.died || ""].join(" ")) };
}).sort(function(a, b){ return a.last.localeCompare(b.last) || a.name.localeCompare(b.name); });

function listPeople(q){
  var words = fold(q || "").trim().split(/\s+/).filter(Boolean);
  var family = $("personLine").value, withPaper = $("hasPaper").checked;
  var filtered = words.length || family || withPaper;
  var hits = index.filter(function(e){
    if(family && !familiesOf(e.id).includes(family)) return false;
    if(withPaper && !papers.some(r => r.people.includes(e.id))) return false;
    return words.every(function(w){ return e.hay.indexOf(w) !== -1; }); });
  /* names that begin with what was typed come first */
  function rank(e){ return words.length && fold(e.name).split(/[\s(]+/).some(function(n){ return n.indexOf(words[0]) === 0; }) ? 0 : 1; }
  if(words.length) hits.sort(function(a, b){ return rank(a) - rank(b); });
  $("findMsg").textContent = !filtered ? "" : hits.length ? hits.length + (hits.length === 1 ? " person" : " people") : "No one by that name or place matches these filters. Try clearing a filter.";
  $("letters").hidden = !!filtered;
  function rowOf(e){ return '<li><a class="' + toneOf(e.id) + '" href="#person-' + e.id + '"><span class="pname">' + esc(e.name) + '</span><span class="pdates">' + esc(PEOPLE[e.id].short) + "</span></a></li>"; }
  if(filtered){ $("peopleList").innerHTML = '<ul class="names">' + hits.map(rowOf).join("") + "</ul>"; return; }
  var by = {}, letters = [];
  hits.forEach(function(e){ var l = fold(e.last).charAt(0).toUpperCase(); if(!by[l]){ by[l] = []; letters.push(l); } by[l].push(e); });
  $("letters").innerHTML = letters.map(function(l){ return '<button type="button" data-l="' + l + '">' + l + "</button>"; }).join("");
  $("peopleList").innerHTML = letters.map(function(l){ return '<section class="letter" id="letter-' + l + '"><h2>' + l + '</h2><ul class="names">' + by[l].map(rowOf).join("") + "</ul></section>"; }).join("");
}
$("find").addEventListener("input", function(){ listPeople(this.value); });
$("find").addEventListener("keydown", function(e){
  if(e.key !== "Enter") return;
  var a = document.querySelector("#peopleList a"); if(a && this.value.trim()) go(a.getAttribute("href").slice(1));
});
$("letters").addEventListener("click", function(e){
  var l = e.target.getAttribute("data-l"); if(l) $("letter-" + l).scrollIntoView({ behavior:calm() ? "auto" : "smooth" });
});

/* ---------- Pictures: gathered from the stories, so each one is described in one place ---------- */
var CHAPTERS = [
  { id:"our-story", t:"Our Story", s:"How many families became one", pic:"assets/scene-crossing.webp" },
  { id:"the-crossing", t:"The Crossing, 1881", s:"Gustav Boeck leaves Hamburg for New York", pic:"assets/scene-hamburg-1881.webp" },
  { id:"old-country", t:"The Old Country", s:"The Prussian towns Gustav and Rosa came from", pic:"assets/scene-konitz.webp" },
  { id:"ohio-california", t:"Ohio & California", s:"Where the family put down roots", pic:"assets/scene-dennison.webp" },
  { id:"even-earlier", t:"Even Earlier", s:"New Amsterdam, and a boy of 16 in 1770", pic:"assets/scene-sally.webp" }
];
var pictures = [];
["scenes","branch-tovar"].concat(CHAPTERS.map(function(c){ return c.id; })).forEach(function(sid){
  var sec = $(sid); if(!sec) return;
  all("figure", sec).forEach(function(fig){
    var img = fig.querySelector("img"); if(!img) return;
    var src = img.getAttribute("src"), story = CHAPTERS.some(function(c){ return c.id === sid; }) ? sid : sid === "branch-tovar" ? "family-tovar" : "";
    var had = pictures.filter(function(p){ return p.src === src; })[0];
    if(had){ if(!had.story) had.story = story; }
    else {
      var box = fig.closest(".hist-card, .feature"), cap = fig.querySelector("figcaption");
      pictures.push({
        src:src, alt:img.alt, w:img.getAttribute("width"), h:img.getAttribute("height"), story:story,
        cap:cap ? cap.textContent.trim() : "",
        text:box ? all("p", box).filter(function(p){ return !p.querySelector(".branch-tag, .btn"); }).map(function(p){ return p.outerHTML; }).join("") : "",
        tags:sid === "branch-tovar" ? "Tovar" : box ? all(".branch-tag", box).map(function(t){ return t.textContent; }).join(" ") : "",
        made:src.includes("field-f46978/") || /scene-|img-(01|10)\./.test(src)
      });
      had = pictures[pictures.length - 1];
    }
    if(sid !== "scenes" && !fig.closest(".feature")){
      img.tabIndex = 0; img.setAttribute("role", "button");
      img.addEventListener("click", function(){ openViewer(had); });
      img.addEventListener("keydown", function(e){ if(e.key === "Enter" || e.key === " "){ e.preventDefault(); openViewer(had); } });
    }
  });
});
pictures.forEach(p => {
  if(/^assets\/phillip-(air-force|river)\.jpg$/.test(p.src)) p.subject = "phillip";
});
pictures.unshift(
  {subject:"phillip", src:"assets/phillip-uniform.webp", w:696,h:1536,alt:"Young Phillip Beck in uniform beside a jet",cap:"Phillip Beck in uniform. Detail from the family’s Air Force photograph.",tags:"Beck",made:false,story:"person-phillip",text:""},
  {subject:"johannisRyerson",place:true,src:"assets/records/habs-ryerson-house.webp",w:872,h:603,alt:"Stone Dutch farmhouse with a porch and side wing",cap:"The Ryerson house at Goffle, New Jersey, in the 1930s. Historic American Buildings Survey, Library of Congress.",tags:"Ryerson",made:false,story:"person-johannisRyerson",text:'<a href="#record-ryerson-house">Read about the house and its source</a>'},
  {subject:"williamNutterMitchell",src:"assets/records/1879-mitchell-portrait.webp",w:460,h:550,alt:"William Nutter Mitchell with white side whiskers and bow tie",cap:"William Nutter Mitchell at 80. Engraving from History of the Fire Lands, 1879.",tags:"Mitchell",made:false,story:"person-williamNutterMitchell",text:'<a href="#record-mitchell-portrait">Read the biography and source</a>'}
);
PHOTOS.forEach(p => {
  p.tags = [p.subject].concat(p.also).reduce((t, id) => t.concat(familiesOf(id).map(k => FAMILIES[k].label)), []).join(" ");
});
pictures.push(...PHOTOS);
pictures.sort((a, b) => !!a.made - !!b.made);
$("albumNames").innerHTML = index.filter(e => familyAlbums.some(a => a[0].includes(e.id)))
  .map(e => '<li><a href="#person-'+e.id+'">'+esc(e.name)+'</a></li>').join("");
function shortCap(p){ return p.cap.replace(/\.$/, "").trim(); }
function picButton(p){
  return '<button type="button" class="pic" data-pic="' + pictures.indexOf(p) + '"><img loading="lazy" decoding="async" width="' + p.w + '" height="' + p.h + '" src="' + p.src + '" alt="' + (p.alt.replace(/\.$/, "") === shortCap(p) ? "" : esc(p.alt)) + '"><span>' + esc(shortCap(p)) + (p.made ? "<small>Painting</small>" : "") + "</span></button>";
}
var viewer = $("viewer"), showing = [], at = 0, picKind = "all";
function kindOf(p){ if(picKind === "faces") return !!p.subject && !p.place; if(picKind === "docs") return !!p.doc; return picKind === "all" || (picKind === "made" ? p.made : !p.made && !p.doc); }
function openViewer(p, set){
  showing = set && set.length ? set : [p]; at = Math.max(0, showing.indexOf(p)); fillViewer();
  if(!viewer.open) viewer.showModal();
}
function fillViewer(){
  var p = showing[at];
  $("vImg").src = p.src; $("vImg").alt = p.alt; $("vCap").textContent = p.cap; $("vText").innerHTML = p.text;
  $("vStory").hidden = !p.story || currentHash === p.story; $("vStory").href = "#" + (p.story || "our-story");
  $("vPrev").hidden = $("vNext").hidden = showing.length < 2;
  $("vCount").textContent = showing.length < 2 ? "" : "Picture " + (at + 1) + " of " + showing.length;
  viewer.scrollTop = 0;
}
function step(n){ if(showing.length < 2) return; at = (at + n + showing.length) % showing.length; fillViewer(); }
$("vPrev").addEventListener("click", function(){ step(-1); });
$("vNext").addEventListener("click", function(){ step(1); });
$("vClose").addEventListener("click", function(){ viewer.close(); });
viewer.addEventListener("click", function(e){ if(e.target === viewer || e.target.closest("a")) viewer.close(); });
viewer.addEventListener("keydown", function(e){ if(e.key === "ArrowRight") step(1); if(e.key === "ArrowLeft") step(-1); });
document.addEventListener("click", function(e){
  var b = e.target.closest("[data-pic]"); if(!b) return;
  openViewer(pictures[+b.getAttribute("data-pic")], all("[data-pic]", b.closest(".gallery")).map(function(x){ return pictures[+x.getAttribute("data-pic")]; }));
});
function familyKey(k){ return fold(FAMILIES[k].label).split(" ")[0]; }
/* Each picture is listed once, under the first family of the person in it, or the first family it is tagged with. */
function homeFamily(p){
  var own = p.subject ? familiesOf(p.subject)[0] : null; if(own) return own;
  var tags = fold(p.tags), found = ALPHA.map(function(k){ return { k:k, i:tags.indexOf(familyKey(k)) }; }).filter(function(x){ return x.i !== -1; }).sort(function(a, b){ return a.i - b.i; })[0];
  return found ? found.k : "";
}
function drawGallery(){
  $("albumLinks").hidden = picKind !== "faces";
  var groups = {};
  pictures.filter(kindOf).forEach(function(p){ var k = homeFamily(p); (groups[k] = groups[k] || []).push(p); });
  var keys = ALPHA.filter(function(k){ return groups[k]; }).concat(groups[""] ? [""] : []);
  function name(k){ return k ? FAMILIES[k].label : "Other places and times"; }
  $("picJump").innerHTML = keys.map(function(k){ return '<button type="button" data-jump="pics-' + (k || "other") + '">' + esc(name(k)) + "</button>"; }).join("");
  $("gallery").innerHTML = keys.map(function(k){
    return '<section class="pic-group" id="pics-' + (k || "other") + '"><h2>' + esc(name(k)) + "</h2>" + (k ? '<p><a href="#family-' + k + '">Go to the ' + esc(FAMILIES[k].label) + " family page</a></p>" : "") +
      '<div class="gallery">' + groups[k].map(picButton).join("") + "</div></section>";
  }).join("");
}
document.addEventListener("click", function(e){
  var b = e.target.closest("[data-jump]"); if(!b) return;
  var t = $(b.getAttribute("data-jump")); if(!t) return;
  var h = t.querySelector("h2") || t;
  t.scrollIntoView({ behavior:calm() ? "auto" : "smooth" });
  h.tabIndex = -1; h.focus({ preventScroll:true });
});
$("picFilter").addEventListener("click", function(e){
  var k = e.target.getAttribute("data-kind"); if(!k) return;
  picKind = k; all("button", this).forEach(function(b){ b.setAttribute("aria-pressed", String(b === e.target)); }); drawGallery();
  if(current === "pictures" && (k === "faces" || currentHash === "portraits")){ currentHash = k === "faces" ? "portraits" : "pictures"; history.replaceState(history.state, "", "#" + currentHash); }
});

/* ---------- The old documents (RECORDS, in index.html) ---------- */
var papers = typeof RECORDS === "undefined" ? [] : RECORDS;
function paperPics(r){
  if(!r.img) return "";
  var pages = [r].concat(r.more || []);
  return pages.map(function(pg, i){
    var alt = r.alt || (pages.length > 1 ? "Picture " + (i + 1) + " of " + pages.length + ", " : "Handwritten lines from the ") + r.what + ". What it says is written out below.";
    return '<div class="paper-pic' + (r.card ? " card" : "") + '" tabindex="0" role="region" aria-label="' + esc(r.title) + ", the original page" + (pages.length > 1 ? " " + (i + 1) : "") + '"><img loading="lazy" decoding="async" width="' + pg.w + '" height="' + pg.h + '" src="' + pg.img + '" alt="' + esc(alt) + '"></div>';
  }).join("");
}
function recordCard(r, tag){
  return '<article class="paper" id="record-' + r.id + '"><' + tag + ">" + esc(r.title) + "</" + tag + '><p class="paper-what">' + esc(r.what) + ". " + esc(r.when) + ". " + esc(r.where) + ".</p>" +
    paperPics(r) +
    '<div class="paper-words"><div>' + (r.says.length ? '<table><caption>What it says</caption><tbody>' + r.says.map(function(l){
      return '<tr><th scope="row">' + esc(l[0]) + "</th><td>" + esc(l[1]) + "</td></tr>"; }).join("") + "</tbody></table>" : "") +
    (r.note ? "<p>" + esc(r.note) + "</p>" : "") + '</div><div><p class="kept"><b>Where it is kept</b>' + esc(r.kept) + ".</p>" +
    '<p class="paper-links">' + (r.url ? '<a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.urlText || "See the whole sheet at the National Archives") + "</a>" : "") + "</p>" +
    '<p class="paper-people">' + known(r.people).map(function(id){ return '<a class="' + toneOf(id) + '" href="#person-' + id + '">' + esc(PEOPLE[id].name) + "</a>"; }).join("") + "</p></div></div></article>";
}
function slip(r){
  var zoom = r.card ? 1.25 : Math.max(2.1, r.w / r.h / 3), left = Math.min(r.names * zoom, zoom - 1);
  var pic = r.img ? '<span class="slip-pic"><img style="width:' + zoom * 100 + "%;margin-left:-" + left * 100 + "%;margin-top:-" + (r.top || 0) * zoom * r.h / r.w * 100 + '%" loading="lazy" decoding="async" src="' + r.img + '" alt=""></span>' : "";
  return '<a class="slip" href="#record-' + r.id + '">' + pic + '<span class="jt">' + esc(r.title) + '</span><span class="js-sub">' + esc(r.what) + "</span></a>";
}
papers.forEach(function(r){
  if(!r.img) return;
  [r].concat(r.more || []).forEach(function(pg, i){
    if(pictures.some(function(p){ return p.src === pg.img; })) return;
    pictures.push({ src:pg.img, w:pg.w, h:pg.h, doc:true, made:false,
      cap:r.title + (i ? ", page " + (i + 1) : ""), alt:r.alt || r.title + ": " + r.what,
      tags:r.lines.filter(function(k){ return FAMILIES[k]; }).map(function(k){ return FAMILIES[k].label; }).join(" "),
      story:"record-" + r.id, text:"<p>" + esc(r.what) + ". " + esc(r.when) + ". " + esc(r.where) + '.</p><p><a href="#record-' + r.id + '">Read what it says and where it is kept</a></p>' });
  });
});
pictures.sort(function(a, b){ function n(p){ return p.made ? 2 : p.doc ? 1 : 0; } return n(a) - n(b); });
$("recordList").innerHTML = papers.map(function(r){ return recordCard(r, "h2"); }).join("");
$("homeRecords").innerHTML = papers.slice(0, 3).map(slip).join("");

/* ---------- Films ---------- */
var films = all("#films .film-card").map(function(c, i){
  var v = c.querySelector("video");
  c.id = "film-" + (v.getAttribute("src") || "").replace(/^.*\/|\.\w+$/g, "");
  v.addEventListener("play", function(){ all("video").forEach(function(o){ if(o !== v) o.pause(); }); });
  return { id:c.id, video:v, title:c.querySelector("h2").textContent, time:c.querySelector(".film-meta").textContent, poster:v.getAttribute("data-poster") };
});
function posterLink(f){ return '<a class="poster" href="#' + f.id + '"><img loading="lazy" decoding="async" width="1280" height="720" src="' + f.poster + '" alt=""><span class="poster-t">' + esc(f.title) + "</span><span>" + esc(f.time) + "</span></a>"; }

/* ---------- A family's page ---------- */
function renderFamily(k){
  var f = FAMILIES[k], key = fold(f.label).split(" ")[0];
  var story = $("branch-" + k), h1 = story && story.querySelector("h1"), t = h1 ? h1.textContent.split(" — ") : [f.label];
  all("#familyStories > article").forEach(function(a){ a.hidden = a !== story; });
  if(h1) h1.hidden = true;
  var sub = t[1] ? t[1].charAt(0).toUpperCase() + t[1].slice(1) : f.sub;
  $("familyTop").innerHTML = '<header class="family-head from-' + f.from + '"><h1>' + esc(t[0]) + '</h1><p class="lede">' + esc(sub) + '</p></header><div class="threads mini" id="miniThreads" aria-hidden="true"></div>';
  $("familyTop").insertAdjacentHTML("beforeend", fieldLinks(k, true));
  drawThreads($("miniThreads"), { only:k });
  var mine = pictures.filter(function(p){ return fold(p.tags).indexOf(key) !== -1; });
  var myFilms = films.filter(function(x){ return x.video.parentElement.dataset.lines ? x.video.parentElement.dataset.lines.split(" ").includes(k) : fold(x.title + " " + x.video.getAttribute("aria-label")).indexOf(key) !== -1; });
  var i = ALPHA.indexOf(k), next = ALPHA[(i + 1) % ALPHA.length];
  $("familySide").innerHTML = "<h2>People in this family</h2><ul class=\"names\">" + known(LINES[k].people).map(function(id){
      return '<li><a class="' + toneOf(id) + '" href="#person-' + id + '"><span class="pname">' + esc(PEOPLE[id].name) + '</span><span class="pdates">' + esc(PEOPLE[id].short) + "</span></a></li>"; }).join("") + "</ul>";
  var extra = document.querySelector(".family-extra"); if(extra) extra.remove();
  var d = document.createElement("div"); d.className = "family-extra";
  var myPapers = papers.filter(function(r){ return r.lines.indexOf(k) !== -1; });
  var photos = mine.filter(function(p){ return !p.made && !p.doc; }), scenes = mine.filter(function(p){ return p.made; });
  function part(id, title, body){ return body ? '<section id="fam-' + id + '"><h2>' + title + "</h2>" + body + "</section>" : ""; }
  function grid(list){ return list.length ? '<div class="gallery">' + list.map(picButton).join("") + "</div>" : ""; }
  d.innerHTML = part("photos", "Photos of this family", grid(photos)) +
    part("records", "Records and historical documents", myPapers.length ? '<p>Tap one to see the whole page and what it says.</p><div class="slips">' + myPapers.map(slip).join("") + "</div>" : "") +
    part("films", "Watch", myFilms.length ? '<div class="posters">' + myFilms.map(posterLink).join("") + "</div>" : "") +
    part("scenes", "Paintings of the places", grid(scenes)) +
    '<p class="onward"><a class="btn quiet" href="#branches">All families</a> <a class="btn" href="#family-' + next + '">Next: ' + esc(FAMILIES[next].label) + "</a></p>";
  var jumps = [["familyStories","Story",true], ["familySide","People",true], ["fam-photos","Photos",photos.length], ["fam-records","Records",myPapers.length], ["fam-films","Films",myFilms.length], ["fam-scenes","Paintings",scenes.length]];
  $("familyTop").querySelector(".family-head").insertAdjacentHTML("afterend", '<nav class="jump" aria-label="On this page">' + jumps.filter(function(j){ return j[2]; }).map(function(j){ return '<button type="button" data-jump="' + j[0] + '">' + j[1] + "</button>"; }).join("") + "</nav>");
  $("family").appendChild(d);
}

/* ---------- Things drawn once ---------- */
var WORDS = "Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen Twenty".split(" ");
$("familyWord").textContent = WORDS[ORDER.length] || ORDER.length;
$("peopleCount").textContent = index.length;
$("familyIndex").innerHTML = ALPHA.map(function(k){
  var f = FAMILIES[k], n = known(LINES[k].people).length;
  return '<li><a class="from-' + f.from + '" href="#family-' + k + '"><span class="fname">' + esc(f.label) + '</span><span class="fsub">' + esc(f.sub) + '</span><span class="fcount">' + n + " people</span></a></li>";
}).join("");
$("posters").innerHTML = films.filter(function(f){ return !/map/i.test(f.title) && (!f.video.parentElement.dataset.lines || f.video.parentElement.dataset.people === "phillip"); }).map(posterLink).join("");
$("journeys").innerHTML = CHAPTERS.map(function(c){
  var p = pictures.filter(function(x){ return x.src === c.pic; })[0];
  return '<a class="journey" href="#' + c.id + '"><img loading="lazy" decoding="async" src="' + c.pic + '"' + (p ? ' width="' + p.w + '" height="' + p.h + '"' : "") + ' alt=""><span class="jt">' + esc(c.t) + '</span><span class="js-sub">' + esc(c.s) + "</span></a>";
}).join("");
CHAPTERS.concat({ id:"timeline", t:"Timeline" }).forEach(function(c, i, list){
  var sec = $(c.id); if(!sec) return;
  var nav = document.createElement("nav"); nav.className = "chapters"; nav.setAttribute("aria-label", "Parts of the story");
  nav.innerHTML = list.map(function(x){ return '<a href="#' + x.id + '"' + (x === c ? ' aria-current="page"' : "") + ">" + esc(x.t) + "</a>"; }).join("");
  sec.insertBefore(nav, sec.firstChild);
  if(list[i + 1]){
    var p = document.createElement("p"); p.className = "onward";
    p.innerHTML = '<a class="btn" href="#' + list[i + 1].id + '">Next: ' + esc(list[i + 1].t) + "</a>"; sec.appendChild(p);
  }
});
listPeople(""); drawGallery();

/* Document filters and short film navigation */
const familyChoices = '<option value="">All families</option>' + ALPHA.map(k =>
  '<option value="'+k+'">'+esc(FAMILIES[k].label)+'</option>').join("");
["personLine","paperLine","timeLine"].forEach(id => $(id).innerHTML = familyChoices);
["personLine","hasPaper"].forEach(id => $(id).onchange = () => listPeople($("find").value));
$("clearPeople").onclick = () => {
  $("find").value = $("personLine").value = ""; $("hasPaper").checked = false;
  listPeople(""); $("find").focus();
};
function fieldLinks(key, family){
  const linked = films.filter(f => (f.video.parentElement.dataset[family ? "lines" : "people"] || "").split(" ").includes(key));
  const records = papers.filter(r => (family ? r.lines : r.people).includes(key));
  if(!linked.length && !records.length) return "";
  const list = records.map(r => '<a href="#record-'+r.id+'">'+esc(r.title)+'</a>').join("")+
    linked.map(f => '<a href="#'+f.id+'">Watch '+esc(f.title)+'</a>').join("");
  const group = '<div class="field-links">'+list+'</div>';
  return records.length > 2 ? '<details class="field-time"><summary>'+records.length+' records'+(linked.length ? ' and films' : '')+'</summary>'+group+'</details>' : group;
}
function filterPapers(){
  const family = $("paperLine").value, words = fold($("paperQuery").value).trim().split(/\s+/);
  let count = 0;
  papers.forEach(r => {
    const card = $("record-"+r.id);
    const hay = fold(card.textContent+" "+r.lines.join(" "));
    card.hidden = Boolean((family && !r.lines.includes(family)) || !words.every(w=>hay.includes(w)));
    if(!card.hidden) count++;
  });
  $("paperCount").textContent = count ? count+" of "+papers.length+" records" : "No matching records. Try clearing a filter.";
}
function clearPapers(){
  $("paperQuery").value = $("paperLine").value = ""; filterPapers();
}
$("paperQuery").oninput = $("paperLine").onchange = filterPapers;
$("clearPapers").onclick = clearPapers;
filterPapers();
const dated = papers.map(r=>({r,year:yearOf(r.when)})).filter(e=>e.year).sort((a,b)=>a.year-b.year);
[...new Set(dated.map(e=>Math.floor(e.year/100)*100))].forEach(y=>$("century").add(new Option(y+"s",y)));
function showYears(){
  const line = $("timeLine").value, start = Number($("century").value);
  $("paperYears").innerHTML = dated.filter(({r,year}) => (!line || r.lines.includes(line)) &&
    (!start || (year >= start && year < start+100))).map(({r,year}) =>
      '<li><strong>'+year+'</strong> <a href="#record-'+r.id+'">'+esc(r.title)+'</a><br>'+esc(r.where)+'</li>'
    ).join("") || "<li>No records for these filters.</li>";
}
$("timeLine").onchange = $("century").onchange = showYears;
showYears();
const shorts = films.filter(f => f.video.parentElement.classList.contains("field-short"));
fieldFilms.forEach(([key,title,lines],i) => {
  $("mapChoice").add(new Option(fieldFamilyNames(lines)+" — "+title,key));
  $("shortIndex").insertAdjacentHTML("beforeend",'<a href="#'+shorts[i].id+'">'+fieldFamilyNames(lines)+'</a>');
});
$("mapChoice").onchange = () => go("map-"+$("mapChoice").value);
/* ---------- Atlas maps: shaded-relief plates with live pins and labels ----------
   Plates are pre-rendered by tools/maps (assets/maps/<story>-<paper|light|navy>.webp); pins, labels and route curves are SVG so they stay sharp,
   take the reader's tone, and can be reached by keyboard. Data: assets/maps/atlas.js. */
var ROUTE_MAPS = {
  "crossing-map-1881": { choice:"Beck / Boeck \u2014 Gustav\u2019s way to America, 1881", places:"Hamburg \u00b7 Leith \u00b7 Glasgow \u00b7 New York", title:"Gustav\u2019s way to America", film:"#the-crossing", filmLabel:"Watch the crossing film", lines:["beck"] },
  "tovar-road": { choice:"Tovar \u2014 The Tovar family\u2019s road", places:"Guadalc\u00e1zar \u00b7 Tula \u00b7 Matamoros \u00b7 South Texas \u00b7 Lamesa \u00b7 Peoria", title:"The Tovar Road, an Animated Map", film:"#films", filmLabel:"See the Tovar road film", lines:["tovar"] }
};
function atlasTone(){ var r = document.documentElement; return r.classList.contains("light") ? "light" : r.classList.contains("archival") ? "paper" : "navy"; }
function atlasDeg(v, pos, neg){ return Math.abs(v).toFixed(2) + "\u00b0\u202f" + (v >= 0 ? pos : neg); }
function atlasWhere(p){ return atlasDeg(p.lat, "N", "S") + ", " + atlasDeg(p.lon, "E", "W"); }
function atlasHTML(st){
  var tone = atlasTone(), src = "assets/maps/" + st.key + "-" + tone + ".webp";
  var alt = "Shaded-relief map: " + st.title + ". " + (st.route ? "Places in order: " : "Approximate places: ") + st.pins.map(function(p){ return p.name + (p.sub ? " (" + p.sub + ")" : ""); }).join(", ") + ".";
  var legs = (st.legs || []).map(function(l){
    return '<g class="atlas-leg ' + l.kind + '" data-a="' + l.a + '" data-b="' + l.b + '"><path class="under" d="' + l.d + '"/><path class="line" d="' + l.d + '"/>' +
      '<path class="arrow" d="M8 0L-6 -5.5L-3 0L-6 5.5Z" transform="translate(' + l.arrow[0] + " " + l.arrow[1] + ") rotate(" + l.arrow[2] + ')"/></g>';
  }).join("");
  var geo = (st.geo || []).map(function(g){
    return '<text class="geo" x="' + g.x + '" y="' + g.y + '" text-anchor="middle" style="font-size:' + g.size + "px;letter-spacing:" + (g.track * 0.55).toFixed(1) + 'px">' + esc(g.t) + "</text>";
  }).join("");
  var pins = st.pins.map(function(p){
    var l = p.label, lx = (l.x - p.x).toFixed(1), ly = (l.y - p.y).toFixed(1);
    return '<g class="atlas-pin" tabindex="0" role="button" data-id="' + p.id + '" aria-label="' + esc(p.name) + (p.sub ? ", " + esc(p.sub) : "") + ", " + (st.route ? "" : "approximate place, ") + atlasWhere(p) + '" transform="translate(' + p.x + " " + p.y + ')">' +
      '<circle class="hit" r="26"/><circle class="ring" r="13"/><circle class="halo" r="7.7"/><circle class="dot" r="5.6"/><circle class="core" r="2.1"/>' +
      '<text class="lbl" x="' + lx + '" y="' + ly + '" text-anchor="' + l.anchor + '">' + esc(p.name) + "</text>" +
      (p.sub ? '<text class="sub" x="' + lx + '" y="' + (parseFloat(ly) + 16).toFixed(1) + '" text-anchor="' + l.anchor + '">' + esc(p.sub) + "</text>" : "") + "</g>";
  }).join("");
  var stops = st.pins.map(function(p){
    return '<li><button type="button" data-id="' + p.id + '">' + esc(p.name) + (p.sub ? " \u00b7 " + esc(p.sub) : "") + "<span>" + atlasWhere(p) + "</span></button></li>";
  }).join("");
  var cap = st.route ? "Places in order of the story, modern coastlines. The curves join the places and are drawn for the picture; they are not charted tracks." :
    "Approximate places, modern boundaries. " + (st.highlight ? "Outlined counties are drawn from modern county lines. " : "") + "Pins mark the named town or the middle of the named county.";
  return '<figure class="atlas" data-key="' + st.key + '"><div class="atlas-scroll" tabindex="0" role="region" aria-label="Map: ' + esc(st.title) + '. Scroll sideways on a small screen.">' +
    '<div class="atlas-plate"><img class="atlas-img" src="' + src + '" width="2400" height="1350" alt="' + esc(alt) + '" decoding="async">' +
    '<svg class="atlas-svg" viewBox="0 0 1280 720" focusable="false"><g class="atlas-geo" aria-hidden="true">' + geo + "</g>" + legs + pins + "</svg></div></div>" +
    '<figcaption><b>' + esc(st.title) + '</b> \u00b7 <span class="atlas-cap">' + cap + '</span> <a class="atlas-full" href="' + src + '">Full-size map</a></figcaption></figure>' +
    '<ol class="atlas-stops">' + stops + '</ol><p class="atlas-note" aria-live="polite"></p>';
}
function wireAtlas(st){
  var fig = document.querySelector("#mapStory .atlas"); if(!fig) return;
  var note = document.querySelector("#mapStory .atlas-note");
  function pinOf(id){ return fig.querySelector('.atlas-pin[data-id="' + id + '"]'); }
  function btnOf(id){ return document.querySelector('#mapStory .atlas-stops button[data-id="' + id + '"]'); }
  function hot(id, on){
    var a = pinOf(id), b = btnOf(id); if(a) a.classList.toggle("on", on); if(b) b.classList.toggle("on", on);
    fig.querySelectorAll(".atlas-leg").forEach(function(g){ if(g.getAttribute("data-a") === id || g.getAttribute("data-b") === id) g.classList.toggle("on", on); });
  }
  function pick(id){
    var p = st.pins.filter(function(q){ return q.id === id; })[0];
    st.pins.forEach(function(q){ var a = pinOf(q.id), b = btnOf(q.id); a.classList.toggle("sel", q.id === id); b.classList.toggle("sel", q.id === id); b.setAttribute("aria-pressed", q.id === id ? "true" : "false"); });
    note.textContent = p.name + (p.sub ? " (" + p.sub + ")" : "") + (st.route ? ": " : ": approximate place, ") + atlasWhere(p) + (p.county ? " (the middle of the county)." : ".");
  }
  st.pins.forEach(function(p){
    var a = pinOf(p.id), b = btnOf(p.id);
    [a, b].forEach(function(el){
      el.addEventListener("mouseenter", function(){ hot(p.id, true); }); el.addEventListener("mouseleave", function(){ hot(p.id, false); });
      el.addEventListener("focus", function(){ hot(p.id, true); }); el.addEventListener("blur", function(){ hot(p.id, false); });
      el.addEventListener("click", function(){ pick(p.id); });
    });
    a.addEventListener("keydown", function(e){ if(e.key === "Enter" || e.key === " "){ e.preventDefault(); pick(p.id); } });
  });
  var sc = fig.querySelector(".atlas-scroll");   // on a narrow screen start with the pins in view
  if(sc.scrollWidth > sc.clientWidth){
    var mid = st.pins.reduce(function(s, p){ return s + p.x; }, 0) / st.pins.length / 1280;
    sc.scrollLeft = Math.max(0, mid * sc.scrollWidth - sc.clientWidth / 2);
  }
  if(!window.atlasWatch){
    window.atlasWatch = true;
    new MutationObserver(function(){
      var f = document.querySelector("#mapStory .atlas"); if(!f) return;
      var t = atlasTone(), im = f.querySelector(".atlas-img"), s = "assets/maps/" + f.getAttribute("data-key") + "-" + t + ".webp";
      if(im.getAttribute("src") !== s){ im.setAttribute("src", s); f.querySelector(".atlas-full").setAttribute("href", s); }
    }).observe(document.documentElement, { attributes:true, attributeFilter:["class"] });
  }
}
if(window.ATLAS) Object.keys(ROUTE_MAPS).forEach(function(k){ if(ATLAS[k]) $("mapChoice").add(new Option(ROUTE_MAPS[k].choice, k)); });
function showMap(query){
  const rm = window.ATLAS && ATLAS[query] && ROUTE_MAPS[query];
  if(rm){
    $("mapChoice").value = query;
    $("mapStory").innerHTML = '<h2>'+esc(rm.title)+'</h2><p>'+esc(rm.places)+'</p>'+atlasHTML(ATLAS[query])+
      '<div class="field-links"><a href="'+rm.film+'">'+esc(rm.filmLabel)+'</a>'+rm.lines.map(k=>'<a href="#family-'+k+'">'+esc(FAMILIES[k].label)+' family</a>').join("")+'</div>';
    wireAtlas(ATLAS[query]); return;
  }
  let i = fieldFilms.findIndex(row=>row[0]===query);
  if(i<0) i=0;
  const [key,title,lines,people,ids] = fieldFilms[i];
  $("mapChoice").value = key;
  const img = fieldDir+key+"-map.png", st = window.ATLAS && ATLAS[key];
  const plate = st ? atlasHTML(st) :
    '<a href="'+img+'"><img src="'+img+'" width="1280" height="720" alt="Open full map of '+esc(fieldPlaces[i])+'"></a>';
  $("mapStory").innerHTML = '<h2>'+esc(title)+'</h2><p>'+esc(fieldPlaces[i])+'</p>'+plate+
    '<div class="field-links"><a href="#'+shorts[i].id+'">Watch the film</a>'+
    lines.split(" ").map(k=>'<a href="#family-'+k+'">'+esc(FAMILIES[k].label)+' family</a>').join("")+
    ids.split(" ").map(id=>'<a href="#record-'+id+'">'+esc(papers.find(r=>r.id===id).title)+'</a>').join("")+'</div>';
  if(st) wireAtlas(st);
}

/* ---------- The family tree you can drag around ----------
   Ancestors above the chosen person, brothers and sisters beside them, husbands, wives and children below. */
var TW = 176, TH = 76, TG = 18, TV = 54;
var tree = { id:"trevor", x:0, y:0, s:1, w:0, h:0, up:innerWidth < 700 ? 2 : 3, down:3 };
$("treeGens").value = String(tree.up);
var tView = $("treeView"), tWorld = $("treeWorld");
function layoutTree(focus){
  var cards = [], lines = [];
  function put(id, x, row, cls){ cards.push({ id:id, x:x, y:row * (TH + TV), cls:cls || "" }); }
  function line(x1, y1, x2, y2){ var my = (y1 + y2) / 2; lines.push("M" + x1 + " " + y1 + "V" + my + "H" + x2 + "V" + y2); }

  /* Below: a person with husbands or wives in one row, their children under them. */
  function downWidth(id, gen, seen){
    var sp = known(PEOPLE[id].spouses), own = (1 + sp.length) * TW + sp.length * 8;
    var kids = gen < tree.down && seen.indexOf(id) === -1 ? known(PEOPLE[id].children) : [];
    var sub = kids.map(function(k){ return downWidth(k, gen + 1, seen.concat(id)); });
    var total = sub.reduce(function(a, b){ return a + b.w; }, 0) + Math.max(0, kids.length - 1) * TG;
    return { id:id, sp:sp, own:own, kids:sub, total:total, w:Math.max(own, total) };
  }
  function downPlace(n, left, gen){
    var start = left + (n.w - n.own) / 2;
    [n.id].concat(n.sp).forEach(function(p, i){
      put(p, start + i * (TW + 8), gen, gen === 0 && i === 0 ? "me" : i ? "spouse" : "");
      if(i) lines.push("M" + (start + i * (TW + 8) - 8) + " " + (gen * (TH + TV) + TH / 2) + "h8");
    });
    var at = left + (n.w - n.total) / 2;
    n.kids.forEach(function(k){
      var kx = downPlace(k, at, gen + 1);
      line(start + TW / 2, gen * (TH + TV) + TH, kx, (gen + 1) * (TH + TV));
      at += k.w + TG;
    });
    return start + TW / 2;
  }
  var down = downWidth(focus, 0, []), me = downPlace(down, 0, 0);

  /* Above: each person sits midway under their own parents. */
  function upWidth(id, gen, seen){
    var pa = gen < tree.up && seen.indexOf(id) === -1 ? parentsOf(id) : {};
    var ps = [pa.f, pa.m].filter(Boolean).map(function(p){ return upWidth(p, gen + 1, seen.concat(id)); });
    var w = ps.reduce(function(a, b){ return a + b.w; }, 0) + Math.max(0, ps.length - 1) * TG;
    return { id:id, ps:ps, w:Math.max(TW, w), more:!ps.length && known(PEOPLE[id].parents).length > 0 };
  }
  function upCenter(n){
    if(!n.ps.length) return n.w / 2;
    var at = 0, cs = n.ps.map(function(p){ var c = at + upCenter(p); at += p.w + TG; return c; });
    return (cs[0] + cs[cs.length - 1]) / 2;
  }
  function upPlace(n, left, gen){
    var c = left + upCenter(n);
    if(gen) put(n.id, c - TW / 2, -gen, n.more ? "more" : "");
    var at = left;
    n.ps.forEach(function(p){
      var pc = upPlace(p, at, gen + 1);
      line(pc, -(gen + 1) * (TH + TV) + TH, c, -gen * (TH + TV));
      at += p.w + TG;
    });
    return c;
  }
  var up = upWidth(focus, 0, []), shift = me - upCenter(up);
  upPlace(up, shift, 0);

  /* Brothers and sisters, to the left of the chosen person. */
  var sibs = [];
  known(PEOPLE[focus].parents).forEach(function(x){ known(PEOPLE[x].children).forEach(function(c){ if(c !== focus && sibs.indexOf(c) === -1) sibs.push(c); }); });
  var first = (down.w - down.own) / 2;
  sibs.slice().reverse().forEach(function(id, i){
    var x = first - (i + 1) * (TW + TG) - TG;
    put(id, x, 0, "sib");
    if(up.ps.length) lines.push("M" + me + " " + (-TV / 2) + "H" + (x + TW / 2) + "V0");
  });
  return { cards:cards, lines:lines };
}
function moveTree(){ tWorld.style.transform = "translate(" + tree.x + "px," + tree.y + "px) scale(" + tree.s + ")"; }
function zoomTree(f, cx, cy){
  if(cx === undefined){ cx = tView.clientWidth / 2; cy = tView.clientHeight / 2; }
  var s = Math.min(1.8, Math.max(.05, tree.s * f)); f = s / tree.s; tree.s = s;
  tree.x = cx - (cx - tree.x) * f; tree.y = cy - (cy - tree.y) * f; moveTree();
}
function centreTree(){
  tree.s = tView.clientWidth < 600 ? .85 : 1;
  tree.x = tView.clientWidth / 2 - (tree.mx + TW / 2) * tree.s;
  tree.y = tView.clientHeight * (tView.clientWidth < 600 ? .48 : .55) - (TH / 2) * tree.s; moveTree();
}
function fitTree(){
  var b = tree.box, s = Math.min(1, (tView.clientWidth - 24) / (b.r - b.l), (tView.clientHeight - 24) / (b.b - b.t));
  tree.s = Math.max(.05, s);
  tree.x = tView.clientWidth / 2 - (b.l + b.r) / 2 * tree.s; tree.y = tView.clientHeight / 2 - (b.t + b.b) / 2 * tree.s; moveTree();
}
function renderTree(id){
  if(id) tree.id = id;
  var t = layoutTree(tree.id), box = { l:1e9, t:1e9, r:-1e9, b:-1e9 };
  t.cards.forEach(function(c){ box.l = Math.min(box.l, c.x); box.t = Math.min(box.t, c.y); box.r = Math.max(box.r, c.x + TW); box.b = Math.max(box.b, c.y + TH); if(c.cls === "me") tree.mx = c.x; });
  tree.box = box;
  var svg = '<svg width="1" height="1" aria-hidden="true"><path d="' + t.lines.join("") + '"/></svg>';
  tWorld.innerHTML = svg + t.cards.map(function(c){
    var p = PEOPLE[c.id], me = c.cls === "me";
    var face = pictures.filter(function(x){ return x.subject === c.id && !x.place && !x.doc && !x.made && !/grave|stone|marker/i.test(x.src + " " + x.cap); })[0];
    var mum = known(PEOPLE[tree.id].parents), own = known(p.parents);
    var note = probableSchuckar(c.id) ? "Probable link" : c.cls === "sib" && mum.length > 1 && own.length > 1 && own.some(function(x){ return mum.indexOf(x) === -1; }) ? (p.female ? "Half sister" : "Half brother") : "";
    var inner = (face ? '<img src="' + face.src + '" alt="" loading="lazy" decoding="async" draggable="false">' : "") +
      '<span class="tx"><span class="pname">' + esc(p.name) + '</span><span class="pdates">' + esc(p.short) + "</span>" + (note ? '<span class="pdates">' + note + "</span>" : "") +
      (me ? '<span class="open">Open page</span>' : "") + (c.cls === "more" ? '<span class="open">More parents ↑</span>' : "") + "</span>";
    var at = ' class="tcard ' + c.cls + " " + toneOf(c.id) + '" style="left:' + c.x + "px;top:" + c.y + 'px"';
    return me ? "<a" + at + ' href="#person-' + c.id + '" aria-label="' + esc(p.name) + ', open their page" draggable="false">' + inner + "</a>"
      : "<a" + at + ' href="#tree-' + c.id + '" draggable="false">' + inner + "</a>";
  }).join("");
  $("treeName").textContent = "Centred on " + PEOPLE[tree.id].name + ". Tap anyone to move the tree to them.";
  centreTree();
}
(function(){
  var pts = new Map(), moved = 0;
  function mid(){ var a = Array.from(pts.values()); return { x:(a[0].x + a[1].x) / 2, y:(a[0].y + a[1].y) / 2, d:Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) }; }
  tView.addEventListener("pointerdown", function(e){ if(e.button) return; if(!pts.size) moved = 0; pts.set(e.pointerId, { x:e.clientX, y:e.clientY }); });
  addEventListener("pointermove", function(e){
    var p = pts.get(e.pointerId); if(!p) return;
    var was = pts.size > 1 ? mid() : null, dx = e.clientX - p.x, dy = e.clientY - p.y;
    moved += Math.abs(dx) + Math.abs(dy); p.x = e.clientX; p.y = e.clientY;
    if(was){ var now = mid(), r = tView.getBoundingClientRect(); tree.x += now.x - was.x; tree.y += now.y - was.y; zoomTree(now.d / (was.d || 1), now.x - r.left, now.y - r.top); }
    else { tree.x += dx; tree.y += dy; moveTree(); }
  });
  function end(e){ pts.delete(e.pointerId); }
  addEventListener("pointerup", end); addEventListener("pointercancel", end);
  /* a drag must not also count as a tap on a person */
  tView.addEventListener("click", function(e){ if(moved > 8){ e.preventDefault(); e.stopPropagation(); } moved = 0; }, true);
  tView.addEventListener("wheel", function(e){ e.preventDefault(); var r = tView.getBoundingClientRect(); zoomTree(Math.exp(-e.deltaY * .0015), e.clientX - r.left, e.clientY - r.top); }, { passive:false });
  tView.addEventListener("keydown", function(e){
    var k = { ArrowLeft:[60, 0], ArrowRight:[-60, 0], ArrowUp:[0, 60], ArrowDown:[0, -60] }[e.key];
    if(k){ e.preventDefault(); tree.x += k[0]; tree.y += k[1]; moveTree(); }
    else if(e.key === "+" || e.key === "="){ zoomTree(1.2); } else if(e.key === "-"){ zoomTree(1 / 1.2); }
  });
  /* bring a person reached with the keyboard into view */
  tWorld.addEventListener("focusin", function(e){
    var c = e.target.closest(".tcard"); if(!c || pts.size) return;
    var r = c.getBoundingClientRect(), v = tView.getBoundingClientRect();
    if(r.left < v.left || r.right > v.right || r.top < v.top || r.bottom > v.bottom){ tree.x += v.left + v.width / 2 - r.left - r.width / 2; tree.y += v.top + v.height / 2 - r.top - r.height / 2; moveTree(); }
  });
  $("treeIn").addEventListener("click", function(){ zoomTree(1.25); });
  $("treeOut").addEventListener("click", function(){ zoomTree(1 / 1.25); });
  $("treeFit").addEventListener("click", fitTree);
  $("treeHome").addEventListener("click", centreTree);
  $("treeGens").addEventListener("change", function(){ tree.up = +this.value; renderTree(); });
  var names = {};
  index.slice().sort(function(a, b){ return a.name.localeCompare(b.name); }).forEach(function(e){
    var label = e.name + " (" + PEOPLE[e.id].short + ")"; names[label] = e.id;
    $("treeNames").appendChild(new Option(label, label));
  });
  $("treeFind").addEventListener("change", function(){ var id = names[this.value]; if(id){ this.value = ""; this.blur(); go("tree-" + id); } });
})();

/* ---------- Moving around ---------- */
var OLD = { "family-tree":"people", scenes:"pictures", "featured-story":"start", explore:"start", find:"people", help:"start" };
var current = null, currentHash = "", viaLink = false, places = {};
function go(hash){ viaLink = true; if(location.hash === "#" + hash) route(); else location.hash = hash; }
document.addEventListener("click", function(e){
  var a = e.target.closest('a[href^="#"]'); if(!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if(a.classList.contains("skip")){ e.preventDefault(); $("content").focus(); return; }
  viaLink = true;
  if(a.getAttribute("href") === location.hash) route();
});
function route(){
  var hash = decodeURIComponent(location.hash.slice(1)) || "start", page = OLD[hash] || hash, m, inner = null, title = "", nav = "";
  if(current) places[currentHash] = scrollY;
  if(hash === "portraits"){ page = "pictures"; $("picFilter").querySelector("[data-kind=faces]").click(); }
  else if(page === "pictures" && picKind === "faces") $("picFilter").querySelector("[data-kind=all]").click();
  if(hash === "maps" || hash.startsWith("map-")){
    page = "maps"; showMap(hash.slice(4));
  }
  if(hash.startsWith("record-") && $(hash)?.hidden) clearPapers();
  if((m = hash.match(/^person-(\w+)$/)) && PEOPLE[m[1]]){ page = "person"; title = PEOPLE[m[1]].name; nav = "people"; }
  else if((m = hash.match(/^tree(?:-(\w+))?$/)) && (!m[1] || PEOPLE[m[1]])){ page = "tree"; title = "Family tree"; nav = "tree"; }
  else if((m = hash.match(/^(?:family|branch)-(\w+)$/)) && FAMILIES[m[1]]){ page = "family"; title = FAMILIES[m[1]].label + " family"; nav = "families"; }
  else if(/^record-/.test(hash) && $(hash)) page = "records";
  else if(/^film-[\w-]+$/.test(hash) && $(hash)) page = "films";
  else if(/^picture-/.test(hash)) page = "pictures";
  else if($(hash) && $(hash).classList.contains("hist-card")){ inner = $(hash); page = inner.closest(".page").id; }
  var sec = $(page);
  if(!sec || !sec.classList.contains("page") || (page === "person" || page === "family") && !m){ page = "start"; sec = $("start"); }
  var first = current === null;
  all("video").forEach(function(v){ v.pause(); });
  if(viewer.open) viewer.close();
  all(".page").forEach(function(s){ s.classList.toggle("open", s === sec); });
  current = page; currentHash = hash;
  all("video[data-poster]", sec).forEach(function(v){ v.poster = v.dataset.poster; });
  if(page === "person") renderPerson(m[1]);
  if(page === "family") renderFamily(m[1]);
  if(page === "tree") renderTree(m[1]);
  if(page === "start") drawThreads($("homeThreads"));
  var h1 = sec.querySelector("h1");
  document.title = (page === "start" ? "" : (title || h1.textContent) + " · ") + "Our Family Tree";
  nav = nav || { people:"people", branches:"families", films:"films", records:"records", pictures:"pictures", timeline:"timeline" }[page] || (CHAPTERS.some(function(c){ return c.id === page; }) ? "story" : "");
  all("[data-nav]").forEach(function(a){ var on = a.getAttribute("data-nav") === nav; if(on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  if(!viaLink && !first && Object.hasOwn(places, hash)){ scrollTo(0, places[hash] || 0); }
  else if(inner || hash === "help" || (page === "films" || page === "records") && hash !== page) $(hash).scrollIntoView();
  else scrollTo(0, 0);
  /* on a phone the sheets are wider than the screen, so start each one at the names */
  if(page === "records") papers.forEach(function(r){ var b = $("record-" + r.id).querySelector(".paper-pic"); if(b && !b.scrollLeft) b.scrollLeft = r.names * b.scrollWidth - 8; });
  if(hash === "find") $("find").focus({ preventScroll:true });
  else if(!first && viaLink){ h1.tabIndex = -1; h1.focus({ preventScroll:true }); }
  if(/^picture-/.test(hash)){ var shared = pictures.find(function(p){ return p.src.replace(/^.*\/|\.\w+$/g, "") === hash.slice(8); }); if(shared) openViewer(shared, pictures); }
  if(viaLink && page === "films" && /^film-[\w-]+$/.test(hash)){ var v = $(hash).querySelector("video"), pr = v.play(); if(pr) pr.catch(function(){}); }
  viaLink = false;
}
if("scrollRestoration" in history) history.scrollRestoration = "manual";
addEventListener("hashchange", route);

/* ---------- Letter size and page colors, remembered between visits ---------- */
var root = document.documentElement;
function keep(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
function redraw(){
  if(current === "start") drawThreads($("homeThreads"));
  if(current === "family") drawThreads($("miniThreads"), { only:currentHash.replace(/^\w+-/, "") });
}
all('[name="size"]').forEach(function(r){
  r.checked = r.value === root.getAttribute("data-textsize");
  r.addEventListener("change", function(){ root.setAttribute("data-textsize", r.value); keep("ft-textsize", r.value); redraw(); });
});
all('[name="tone"]').forEach(function(r){
  r.checked = r.value === (root.classList.contains("light") ? "light" : root.classList.contains("archival") ? "paper" : "navy");
  r.addEventListener("change", function(){
    root.classList.toggle("archival", r.value === "paper"); root.classList.toggle("light", r.value === "light");
    keep("ft-tone", r.value); keep("ft-contrast", r.value === "light" ? "1" : "0");
  });
});
var rb = $("readingBtn"), rp = $("reading");
function openReading(on){ rp.hidden = !on; rb.setAttribute("aria-expanded", String(on)); }
rb.addEventListener("click", function(){ openReading(rp.hidden); });
document.addEventListener("click", function(e){ if(!rp.hidden && !rp.contains(e.target) && !rb.contains(e.target)) openReading(false); });
document.addEventListener("keydown", function(e){ if(e.key === "Escape" && !rp.hidden){ openReading(false); rb.focus(); } });

var lastW = innerWidth, timer;
addEventListener("resize", function(){ if(innerWidth === lastW) return; lastW = innerWidth; clearTimeout(timer); timer = setTimeout(redraw, 120); });
route();
})();
