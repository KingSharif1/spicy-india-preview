/* Spicy India preview — fills the pages from data/site.json and data/menu.json.
   Edit those two files to change hours, contact details, dishes, or prices. */
(function () {
  "use strict";
  var script = document.currentScript;
  var root = new URL("../", script.src); // site root, works on /spicy-india-preview/ paths
  var page = document.body.getAttribute("data-page") || "home";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function titleCase(s) {
    if (s !== s.toUpperCase()) return s;
    return s.toLowerCase().replace(/(^|[\s\-(\/])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function slug(s) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }
  function getJSON(path) {
    return fetch(new URL(path, root), { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(path + " " + r.status);
      return r.json();
    });
  }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  function hoursTable(rows) {
    return '<table class="hours">' + rows.map(function (r) {
      var t = r.closed ? "Closed" : (r.times || []).map(esc).join("<br>");
      return '<tr' + (r.closed ? ' class="closed"' : "") + "><td>" + esc(r.days) + "</td><td>" + t + "</td></tr>";
    }).join("") + "</table>";
  }

  function applySite(s) {
    if (s.orderUrl) each("a.order-link", function (a) { a.href = s.orderUrl; });
    each("[data-phone]", function (el) {
      el.textContent = s.phone;
      if (el.tagName === "A" && s.phoneTel) el.href = "tel:" + s.phoneTel;
    });
    each("a[data-call]", function (a) { if (s.phoneTel) a.href = "tel:" + s.phoneTel; });
    each("[data-address]", function (el) { el.textContent = s.address; });
    each("[data-city]", function (el) { el.textContent = s.city; });
    each("[data-address-full]", function (el) { el.textContent = s.address + ", " + s.city; });
    if (s.mapsUrl) each("a[data-maps]", function (a) { a.href = s.mapsUrl; });
    each("[data-closed-note]", function (el) { el.textContent = s.closedNote; });
    each("[data-hero-hours]", function (el) { el.textContent = s.heroHours; });
    if (s.businessHours) each('[data-hours="business"]', function (el) { el.innerHTML = hoursTable(s.businessHours); });
    if (s.carryoutHours) each('[data-hours="carryout"]', function (el) { el.innerHTML = hoursTable(s.carryoutHours); });
  }

  /* Category photos and notes come from the restaurant's printed menu (spicyindia.us/Menu.html).
     Key = category name turned into its link id. A category not listed here shows no photo. */
  var PHOTOS = {
    "appetizers-vegetarian": ["menu-appetizers.webp", "Fried appetizers, from the printed menu"],
    "biriyani": ["menu-biryani.webp", "Biryani, from the printed menu"],
    "kebabs": ["menu-kebabs.webp", "Kebabs, from the printed menu"],
    "entrees-vegetarian-curries": ["menu-veg-curries.webp", "Vegetarian curry, from the printed menu"],
    "entrees-non-vegetarian-curries": ["menu-nonveg-curries.webp", "Curry, from the printed menu"],
    "indo-chinese-fried-rice": ["menu-fried-rice.webp", "Fried rice, from the printed menu"],
    "indo-chinese-noodles": ["menu-noodles.webp", "Noodles, from the printed menu"],
    "south-indian-rice": ["menu-south-indian-rice.webp", "South Indian rice, from the printed menu"],
    "breads": ["menu-breads.webp", "Naan breads, from the printed menu"],
    "mango-lassi": ["menu-drinks.webp", "Mango lassi, from the printed menu"],
    "desserts": ["menu-desserts.webp", "Gulab jamun, from the printed menu"]
  };
  var NOTES = {
    "biriyani": "Served with Raitha or Salan",
    "kebabs": "Served with Plain Naan",
    "entrees-vegetarian-curries": "Served with Basmati Rice",
    "entrees-non-vegetarian-curries": "Served with Basmati Rice",
    "indo-chinese-fried-rice": "Served with Hot Sauce",
    "indo-chinese-noodles": "Served with Hot Sauce"
  };

  function renderMenu(menu) {
    var nav = document.getElementById("catnav-list");
    var out = document.getElementById("menu-list");
    if (!nav || !out) return;
    var navHtml = "", html = "";
    menu.forEach(function (c) {
      var id = slug(c.cat), name = titleCase(c.cat);
      var photo = c.image ? [String(c.image), name] : PHOTOS[id];
      navHtml += '<li><a href="#' + id + '">' + esc(name) + "</a></li>";
      html += '<section class="mcat" id="' + id + '" aria-labelledby="' + id + '-h"><div class="mcat-head">';
      if (photo) {
        var src = photo[0].indexOf("/") !== -1 ? photo[0] : "assets/printed/" + photo[0];
        html += '<img class="mcat-photo" src="' + esc(new URL(src, root).href) + '" alt="' + esc(photo[1]) + '" width="320" height="320" loading="lazy">';
      }
      html += '<div class="mcat-title"><h2 id="' + id + '-h"><span>' + esc(name) + "</span></h2>" +
        (NOTES[id] ? '<p class="mcat-note">' + esc(NOTES[id]) + "</p>" : "") + '</div></div><ul class="items">';
      c.items.forEach(function (it) {
        html += '<li class="item"><div class="row"><span class="nm">' + esc(it.name) + '</span><span class="pr">' + esc(it.price) + "</span></div>" +
          (it.desc ? '<p class="ds">' + esc(it.desc) + "</p>" : "") + "</li>";
      });
      html += "</ul></section>";
    });
    nav.innerHTML = navHtml;
    out.innerHTML = html;
    spy(nav);
    if (location.hash) {
      var t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (t) t.scrollIntoView();
    }
  }

  function spy(nav) {
    var links = Array.prototype.slice.call(nav.querySelectorAll("a"));
    var secs = links.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
    var current = -1, ticking = false;
    function update() {
      ticking = false;
      var head = document.querySelector(".site-head"), bar = document.querySelector(".catnav");
      var line = (head ? head.offsetHeight : 0) + (bar ? bar.offsetHeight : 0) + 56;
      var idx = 0;
      for (var i = 0; i < secs.length; i++) {
        if (secs[i] && secs[i].getBoundingClientRect().top <= line) idx = i;
      }
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) idx = secs.length - 1;
      if (idx === current) return;
      current = idx;
      links.forEach(function (a, i) {
        if (i === idx) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
      var a = links[idx];
      if (a) {
        var left = a.offsetLeft - nav.offsetLeft, right = left + a.offsetWidth;
        if (left < nav.scrollLeft + 16) nav.scrollTo({ left: Math.max(0, left - 16), behavior: "smooth" });
        else if (right > nav.scrollLeft + nav.clientWidth - 16) nav.scrollTo({ left: right - nav.clientWidth + 16, behavior: "smooth" });
      }
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  getJSON("data/site.json").then(applySite).catch(function () { /* keep the built-in details */ });
  if (page === "menu") {
    getJSON("data/menu.json").then(renderMenu).catch(function () { /* keep the built-in menu */ });
  }

  var b = document.querySelector(".menu-toggle"), n = document.getElementById("nav");
  if (b && n) {
    b.addEventListener("click", function () { var o = n.classList.toggle("open"); b.setAttribute("aria-expanded", o); });
    n.addEventListener("click", function (e) { if (e.target.tagName === "A") { n.classList.remove("open"); b.setAttribute("aria-expanded", "false"); } });
  }
})();
