/* Our Family Tree: English / Spanish switch.
   English is the default and is what the page is written in. Spanish is added on top of it:
   assets/i18n-es.js holds the Spanish interface text, and this file swaps it in and out of the page.

   - The choice is kept in localStorage ("familyTreeLang"). ?lang=es or ?lang=en in the address overrides it and is remembered.
   - It sets <html lang> and the page title.
   - A MutationObserver translates whatever the page draws later (people, families, records, the tree, pop-ups),
     so every new screen comes up in the chosen language without site.js knowing about it.
   - Switching back to English puts back the exact original text, then redraws the current page.
   Text with no Spanish entry is left in English, never blanked. Names, places and quoted records are never touched. */
(function(){
"use strict";
var KEY = "familyTreeLang", ATTRS = ["aria-label", "title", "placeholder", "alt"];
var root = document.documentElement;
var SPANISH = window.FT_I18N && window.FT_I18N.es;
var BUTTON = {
  en:{ label:"Switch the site to Spanish (Español)", lang:"en" },
  es:{ label:"Cambiar el sitio a inglés (English)", lang:"es" }
};

function stored(){ try{ return localStorage.getItem(KEY); }catch(e){ return null; } }
function keep(l){ try{ localStorage.setItem(KEY, l); }catch(e){} }
function fromAddress(){ var m = /[?&]lang=(en|es)(?:&|#|$)/i.exec(location.search); return m ? m[1].toLowerCase() : null; }

var lang = fromAddress() || stored();
if(lang !== "es" || !SPANISH) lang = "en";
if(fromAddress()) keep(lang);

var textInfo = new WeakMap(), textNodes = [];
var attrInfo = new WeakMap(), attrEls = [];
var observer = null;

function skipTag(el){ return !el || el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.tagName === "TEXTAREA" || el.tagName === "NOSCRIPT"; }
function skip(el){ return skipTag(el) || !!(el.closest && el.closest('[translate="no"]')); }
function core(s){ return s.replace(/\s+/g, " ").trim(); }

function titleOf(text){
  return text.split(" · ").map(function(part){ return SPANISH.tr(part, null) || part; }).join(" · ");
}
function translateText(node){
  var el = node.parentElement, info = textInfo.get(node), s = node.nodeValue;
  if(skipTag(el) || (info && s === info.es)) return;
  var c = core(s);
  if(!c) return;
  if(el.tagName !== "TITLE" && el.closest('[translate="no"]')) return;
  var out = el.tagName === "TITLE" ? titleOf(c) : SPANISH.tr(c, el);
  if(out == null || out === c){ if(info) textInfo.delete(node); return; }
  var m = /^(\s*)[\s\S]*?(\s*)$/.exec(s), next = m[1] + out + m[2];
  textInfo.set(node, { en:s, es:next });
  textNodes.push(node);
  node.nodeValue = next;
}
function translateAttr(el, name){
  var v = el.getAttribute(name), map = attrInfo.get(el), info = map && map[name];
  if(v == null || (info && v === info.es) || skip(el)) return;
  var c = core(v), out = c ? SPANISH.tr(c, el) : null;
  if(out == null || out === c){ if(info) delete map[name]; return; }
  if(!map){ map = {}; attrInfo.set(el, map); attrEls.push(el); }
  map[name] = { en:v, es:out };
  el.setAttribute(name, out);
}
function attrsOf(el){ for(var i = 0; i < ATTRS.length; i++) if(el.hasAttribute(ATTRS[i])) translateAttr(el, ATTRS[i]); }
function translateTree(n){
  if(n.nodeType === 3){ translateText(n); return; }
  if(n.nodeType !== 1 || skip(n)) return;
  attrsOf(n);
  var w = document.createTreeWalker(n, 5), x;
  while((x = w.nextNode())){
    if(x.nodeType === 3) translateText(x);
    else if(!skipTag(x)) attrsOf(x);
  }
}
function restore(){
  textNodes.forEach(function(n){ var i = textInfo.get(n); if(i && n.nodeValue === i.es) n.nodeValue = i.en; textInfo.delete(n); });
  attrEls.forEach(function(el){
    var map = attrInfo.get(el); if(!map) return;
    Object.keys(map).forEach(function(k){ if(el.getAttribute(k) === map[k].es) el.setAttribute(k, map[k].en); });
    attrInfo.delete(el);
  });
  textNodes = []; attrEls = [];
}
function prune(){
  if(textNodes.length > 12000) textNodes = textNodes.filter(function(n){ return n.isConnected; });
  if(attrEls.length > 6000) attrEls = attrEls.filter(function(e){ return e.isConnected; });
}
function onMutations(records){
  records.forEach(function(r){
    if(r.type === "childList") r.addedNodes.forEach(translateTree);
    else if(r.type === "characterData") translateText(r.target);
    else if(r.type === "attributes") translateAttr(r.target, r.attributeName);
  });
  prune();
  if(observer) observer.takeRecords();   /* drop the changes we just made ourselves */
}
function watch(on){
  if(!on){ if(observer){ observer.disconnect(); observer = null; } return; }
  if(observer) return;
  observer = new MutationObserver(onMutations);
  observer.observe(root, { childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:ATTRS });
}

var btn = document.getElementById("langBtn"), note = document.getElementById("langNote");
function paint(){
  root.setAttribute("lang", lang);
  root.setAttribute("data-lang", lang);
  if(btn){
    var b = BUTTON[lang];
    btn.querySelector(".lang-code").textContent = lang.toUpperCase();
    btn.setAttribute("aria-label", b.label); btn.setAttribute("title", b.label); btn.setAttribute("lang", b.lang);
  }
  if(note){ note.hidden = lang !== "es"; note.textContent = lang === "es" ? SPANISH.note : ""; }
}
function apply(){
  paint();
  if(lang === "es"){ watch(true); translateTree(document.body); var t = document.querySelector("title"); if(t) translateTree(t); if(observer) observer.takeRecords(); }
  else { watch(false); restore(); }
}
function setLang(next){
  if(next === lang || (next === "es" && !SPANISH)) return;
  lang = next; keep(lang);
  if(fromAddress()){ var q = location.search.replace(/([?&])lang=[^&#]*/i, "$1lang=" + lang); history.replaceState(history.state, "", q + location.hash); }
  apply();
  /* Redraw the open page so anything built from page text comes out in the new language. */
  dispatchEvent(new HashChangeEvent("hashchange"));
  dispatchEvent(new CustomEvent("familytree:languagechange", { detail:{ lang:lang } }));
}
if(btn) btn.addEventListener("click", function(){ setLang(lang === "es" ? "en" : "es"); });
window.FT_LANG = { get:function(){ return lang; }, set:setLang };
apply();
})();
