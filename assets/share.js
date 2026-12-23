/* Share buttons: films, records, pictures and the page being read. Uses the phone's share sheet,
   or copies the link where there is none. */
(function () {
  function link(hash) { return location.origin + location.pathname + "#" + hash; }
  function send(btn, title, hash) {
    var url = link(hash);
    function copied() {
      if (!btn.dataset.label) btn.dataset.label = btn.textContent;
      btn.textContent = "Link copied";
      setTimeout(function () { btn.textContent = btn.dataset.label; }, 2500);
    }
    function copy() {
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(copied, function () { prompt("Copy this link", url); });
      else prompt("Copy this link", url);
    }
    if (navigator.share) navigator.share({ title: title, url: url }).catch(function (e) { if (e.name !== "AbortError") copy(); });
    else copy();
  }
  function button(label, hash, title) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "btn quiet share"; b.textContent = label;
    b.addEventListener("click", function () {
      send(b, title ? title() : document.title, hash ? hash() : location.hash.slice(1) || "start");
    });
    return b;
  }

  document.querySelectorAll("#films .film-card").forEach(function (card) {
    var name = card.querySelector("h2").textContent;
    var row = document.createElement("p");
    row.className = "share-row";
    row.appendChild(button("Share this film", function () { return card.id; }, function () { return name; }));
    card.querySelector(".film-meta").after(row);
  });

  document.querySelectorAll("#recordList .paper").forEach(function (paper) {
    var name = paper.querySelector("h2").textContent;
    paper.querySelector(".paper-links").appendChild(button("Share this record", function () { return paper.id; }, function () { return name; }));
  });

  var img = document.getElementById("vImg");
  document.querySelector("#viewer .actions").appendChild(button("Share",
    function () { return "picture-" + img.getAttribute("src").replace(/^.*\/|\.\w+$/g, ""); },
    function () { return document.getElementById("vCap").textContent; }));

  document.querySelector(".foot .footlinks").appendChild(button("Share this page"));
})();
