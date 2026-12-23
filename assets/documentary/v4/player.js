/* Films play the narrated cuts in English (ElevenLabs Eleven v4, voice David) or Spanish (voice Elian).
   The pages name each film by its first MP4; this points every such <video> at the current cut. Film cards on
   the Films page get English / Español buttons. Other players follow the site language. */
(function () {
  var BASE = "assets/documentary/v4/";
  var SLUGS = ["ball","beck-line","before","brewer","coppersmith-animated","crossing-map-1881","daughdrill","draft","duarte-line","franc-line","givens","ohio","parish","phillip","ruby","tovar-line","tovar-road"];
  var LABELS = { en: "English", es: "Español" };

  var css = document.createElement("style");
  css.textContent =
    ".v4-stage{display:grid;gap:.7rem;align-content:start;min-width:0}" +
    ".v4-stage video{width:100%;aspect-ratio:16/9;background:#000}" +
    "@media (min-width:900px){.film-card>.v4-stage{grid-row:1 / 5}}" +
    ".v4-lang{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}" +
    ".v4-lang button{cursor:pointer;font:inherit;min-height:44px;padding:.35rem .9rem}" +
    ".v4-lang .v4-status{color:var(--soft,inherit);font-size:.9em}";
  document.head.appendChild(css);

  function siteLang() { try { return localStorage.getItem("familyTreeLang") === "es" ? "es" : "en"; } catch (e) { return "en"; } }
  function slugOf(v) {
    var m = (v.getAttribute("src") || "").match(/([^\/]+)\.mp4$/);
    return m && SLUGS.indexOf(m[1]) > -1 ? m[1] : null;
  }
  function showingCaptions(v) {
    for (var i = 0; i < v.textTracks.length; i++) if (v.textTracks[i].mode === "showing") return true;
    return false;
  }

  /* point one player at a language, keeping the viewer's place if they had started watching */
  function show(p, lang, status) {
    if (p.lang === lang) return;
    var v = p.video, first = !p.lang;
    var ratio = !first && v.duration > 0 && isFinite(v.duration) ? v.currentTime / v.duration : 0;
    var playing = !first && !v.paused && !v.ended, captions = !first && showingCaptions(v);
    p.lang = lang;
    while (v.firstChild) v.removeChild(v.firstChild);
    var t = document.createElement("track");
    t.kind = "captions"; t.srclang = lang; t.label = LABELS[lang];
    t.src = BASE + p.slug + "-" + lang + ".vtt";
    v.appendChild(t);
    v.setAttribute("lang", lang);
    var file = v.closest(".film-card");
    file = file && file.querySelector("a[download]");
    if (file) file.setAttribute("href", BASE + p.slug + "-" + lang + ".mp4");
    v.preload = ratio || playing ? "metadata" : "none";
    v.src = BASE + p.slug + "-" + lang + ".mp4";
    if (!ratio && !playing) return;
    v.addEventListener("loadedmetadata", function () {
      if (ratio > 0) { try { v.currentTime = ratio * v.duration; } catch (e) {} }
      if (captions && v.textTracks.length) v.textTracks[0].mode = "showing";
      if (playing) { var q = v.play(); if (q && q.catch) q.catch(function () { if (status) status.textContent = "Press play to continue."; }); }
    }, { once: true });
    v.load();
  }

  var players = [];
  function setup(video) {
    if (video.dataset.v4) return;
    var slug = slugOf(video);
    if (!slug) return;
    video.dataset.v4 = slug;
    var p = { video: video, slug: slug, lang: null, picked: false };
    players.push(p);

    var card = video.closest("#films .film-card");
    if (card) {
      var stage = document.createElement("div");
      stage.className = "v4-stage";
      video.before(stage);
      stage.appendChild(video);

      var bar = document.createElement("div");
      bar.className = "v4-lang"; bar.setAttribute("role", "group");
      bar.setAttribute("aria-label", "Narration / Narración");
      var status = document.createElement("span");
      status.className = "v4-status"; status.setAttribute("role", "status"); status.setAttribute("aria-live", "polite");
      p.buttons = {};
      p.status = status;
      ["en", "es"].forEach(function (lang) {
        var b = document.createElement("button");
        b.type = "button"; b.textContent = LABELS[lang]; b.lang = lang;
        b.addEventListener("click", function () { p.picked = true; status.textContent = ""; show(p, lang, status); press(p); });
        p.buttons[lang] = b; bar.appendChild(b);
      });
      bar.appendChild(status);
      stage.appendChild(bar);
    }
    show(p, siteLang());
    press(p);
  }
  function press(p) {
    if (!p.buttons) return;
    Object.keys(p.buttons).forEach(function (k) {
      p.buttons[k].setAttribute("aria-pressed", String(k === p.lang));
      p.buttons[k].className = "btn" + (k === p.lang ? "" : " quiet");
    });
  }

  function scan() { document.querySelectorAll("video").forEach(setup); }
  scan();
  var grid = document.querySelector("#films .film-grid");
  if (grid) new MutationObserver(scan).observe(grid, { childList: true });

  // one film at a time
  document.addEventListener("play", function (e) {
    document.querySelectorAll("video").forEach(function (o) { if (o !== e.target) o.pause(); });
  }, true);

  // Follow the site language when the visitor has not picked a version on that film.
  function follow() {
    var want = siteLang();
    players.forEach(function (p) { if (!p.picked) { show(p, want, p.status); press(p); } });
  }
  window.addEventListener("storage", function (e) { if (e.key === "familyTreeLang") follow(); });
  window.addEventListener("hashchange", follow);
  // i18n.js runs after this file, so a ?lang= address is only known once the page has loaded.
  window.addEventListener("load", follow);
})();
