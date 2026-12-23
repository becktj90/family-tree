/* Narration switcher for the Films page: English (ElevenLabs Eleven v4, voice David),
   Spanish (Eleven v4, voice Elian) or the Original edition.
   The original <video> elements, their sources and captions are never changed. Each card gets a
   second <video> for the Eleven v4 cuts and the original is simply shown or hidden. */
(function () {
  var BASE = "assets/documentary/v4/";
  var SLUGS = ["ball","beck-line","before","brewer","coppersmith-animated","crossing-map-1881","daughdrill","draft","duarte-line","franc-line","givens","ohio","parish","phillip","ruby","tovar-line","tovar-road"];
  var grid = document.querySelector("#films .film-grid");
  if (!grid) return;

  var css = document.createElement("style");
  css.textContent =
    ".v4-stage{display:grid;gap:.7rem;align-content:start;min-width:0}" +
    ".v4-stage video{width:100%;aspect-ratio:16/9;background:#000}" +
    "@media (min-width:900px){.film-card>.v4-stage{grid-row:1 / 5}}" +
    ".v4-lang{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}" +
    ".v4-lang button{cursor:pointer;font:inherit;min-height:44px;padding:.35rem .9rem}" +
    ".v4-lang .v4-status{color:var(--soft,inherit);font-size:.9em}" +
    ".v4-credit{color:var(--soft,inherit);margin-top:1rem}";
  document.head.appendChild(css);

  function savedLang() { try { return localStorage.getItem("familyTreeLang"); } catch (e) { return null; } }
  function defaultMode() { return savedLang() === "es" ? "es" : "en"; }
  function slugOf(v) {
    var s = v.getAttribute("src") || v.getAttribute("data-stream") || "";
    var m = s.match(/([^\/]+)\.(?:mp4|m3u8)$/);
    return m && SLUGS.indexOf(m[1]) > -1 ? m[1] : null;
  }

  var LABELS = { en: "English · David (Eleven v4)", es: "Español · Elian (Eleven v4)", original: "Original" };

  function setup(card) {
    var v = card.querySelector("video");
    if (!v || card.dataset.v4) return;
    var slug = slugOf(v);
    if (!slug) return;
    card.dataset.v4 = "1";

    var stage = document.createElement("div");
    stage.className = "v4-stage";
    v.before(stage);
    stage.appendChild(v);

    var n = document.createElement("video");
    n.controls = true; n.setAttribute("playsinline", ""); n.preload = "none";
    n.className = v.className;
    if (v.getAttribute("width")) { n.setAttribute("width", v.getAttribute("width")); n.setAttribute("height", v.getAttribute("height")); }
    n.setAttribute("aria-label", v.getAttribute("aria-label") || slug);
    n.dataset.v4 = slug;
    stage.appendChild(n);

    var bar = document.createElement("div");
    bar.className = "v4-lang"; bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "Narration / Narración");
    var status = document.createElement("span");
    status.className = "v4-status"; status.setAttribute("role", "status"); status.setAttribute("aria-live", "polite");
    var buttons = {};
    ["en", "es", "original"].forEach(function (mode) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = LABELS[mode]; b.dataset.mode = mode;
      if (mode !== "original") b.lang = mode;
      b.addEventListener("click", function () { card.dataset.v4Manual = "1"; apply(mode); });
      buttons[mode] = b; bar.appendChild(b);
    });
    bar.appendChild(status);
    stage.appendChild(bar);

    var mode = null;
    function active() { return mode === "original" ? v : n; }
    function showingCaptions(el) {
      for (var i = 0; i < el.textTracks.length; i++) if (el.textTracks[i].mode === "showing") return true;
      return false;
    }
    function apply(next, initial) {
      if (next === mode) return;
      var from = active(), wasPlaying = !initial && !from.paused && !from.ended;
      var ratio = !initial && from.duration > 0 && isFinite(from.duration) ? from.currentTime / from.duration : 0;
      var cc = !initial && showingCaptions(from);
      if (!initial) from.pause();
      mode = next;
      Object.keys(buttons).forEach(function (k) {
        buttons[k].setAttribute("aria-pressed", String(k === mode));
        buttons[k].className = "btn" + (k === mode ? "" : " quiet");
      });
      var to = active();
      v.style.display = mode === "original" ? "" : "none";
      n.style.display = mode === "original" ? "none" : "";
      if (mode !== "original") {
        var src = BASE + slug + "-" + mode + ".mp4";
        if (n.getAttribute("data-mode") !== mode) {
          n.setAttribute("data-mode", mode);
          n.poster = v.poster || v.getAttribute("data-poster") || "";
          n.setAttribute("lang", mode);
          while (n.firstChild) n.removeChild(n.firstChild);
          var t = document.createElement("track");
          t.kind = "captions"; t.srclang = mode;
          t.label = mode === "es" ? "Español" : "English";
          t.src = BASE + slug + "-" + mode + ".vtt";
          n.appendChild(t);
          n.preload = initial ? "none" : "metadata";
          n.src = src;
        }
      }
      status.textContent = initial ? "" : (mode === "original" ? "Original edition." : "Eleven v4 narration: " + (mode === "es" ? "Español" : "English") + ".");
      if (!initial) {
        var resume = function () {
          if (to.duration > 0 && isFinite(to.duration) && ratio > 0) { try { to.currentTime = ratio * to.duration; } catch (e) {} }
          if (cc && to.textTracks.length) to.textTracks[0].mode = "showing";
          if (wasPlaying) { var p = to.play(); if (p && p.catch) p.catch(function () { status.textContent = "Press play to continue."; }); }
        };
        if (to.readyState >= 1) resume(); else { to.addEventListener("loadedmetadata", resume, { once: true }); if (to.preload === "none") to.load(); }
      }
    }
    card._v4Apply = apply;
    apply(defaultMode(), true);
  }

  function scan() { grid.querySelectorAll(".film-card").forEach(setup); }
  scan();
  new MutationObserver(scan).observe(grid, { childList: true });

  // Follow the site language when the visitor has not picked a version on that film.
  function follow() {
    var want = defaultMode();
    grid.querySelectorAll(".film-card").forEach(function (c) { if (c._v4Apply && !c.dataset.v4Manual) c._v4Apply(want); });
  }
  window.addEventListener("storage", function (e) { if (e.key === "familyTreeLang") follow(); });
  window.addEventListener("hashchange", follow);

  var credit = document.createElement("p");
  credit.className = "v4-credit";
  credit.innerHTML = "Narration in the English and Español cuts is made by a computer: ElevenLabs Eleven v4, voices David and Elian. " +
    "La narración en español e inglés es sintética (ElevenLabs Eleven v4). The Original editions are unchanged.";
  grid.after(credit);
})();
