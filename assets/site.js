/* Spicy India preview — fills the pages from data/site.json and data/menu.json.
   Edit those two files to change hours, contact details, dishes, or prices. */
/* ===== ORDER PLUG-IN CONFIG — swap these three links and every Order button updates ===== */
var ORDER_CONFIG = {
  direct:   "https://www.orderspicyindia.com/",                                  // DoorDash Direct / Uber Webshop link goes here (0% commission)
  doordash: "https://www.doordash.com/store/spicy-india-27898248/",
  ubereats: "https://www.ubereats.com/store/spicy-india/Wmg-VqeCQZupFC08K5V_Sw",
  phone: "tel:+13252154770",
  maps: "https://www.google.com/maps/search/?api=1&query=Spicy+India+243+W+Stamford+St+Abilene+TX+79601"
};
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
    "appetizers-vegetarian": ["menu-appetizers.jpg", "Fried appetizers, from the printed menu"],
    "biriyani": ["menu-biryani.jpg", "Biryani, from the printed menu"],
    "kebabs": ["menu-kebabs.jpg", "Kebabs, from the printed menu"],
    "entrees-vegetarian-curries": ["menu-veg-curries.jpg", "Vegetarian curry, from the printed menu"],
    "entrees-non-vegetarian-curries": ["menu-nonveg-curries.jpg", "Curry, from the printed menu"],
    "indo-chinese-fried-rice": ["menu-fried-rice.jpg", "Fried rice, from the printed menu"],
    "indo-chinese-noodles": ["menu-noodles.jpg", "Noodles, from the printed menu"],
    "south-indian-rice": ["menu-south-indian-rice.jpg", "South Indian rice, from the printed menu"],
    "breads": ["menu-breads.jpg", "Naan breads, from the printed menu"],
    "mango-lassi": ["menu-drinks.jpg", "Mango lassi, from the printed menu"],
    "desserts": ["menu-desserts.jpg", "Gulab jamun, from the printed menu"]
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
      c.items.forEach(function (it, ii) {
        var veg = !/non-vegetarian/.test(id) && (/vegetarian|breads|mango-lassi|desserts|south-indian/.test(id) || /^(Vegetable|Paneer|Palak|Dal|Aloo|Okra|Channa|Mutter|Malai|Mirch|Mushroom|Kadai Vegetable|Gutti|Gongura Dal)/.test(it.name));
        var spicy = /chilli|vindaloo|bullet|chettinad|gongura|mirchi|65/i.test(it.name);
        var img = photo ? new URL(src, root).href : "";
        html += '<li class="item" tabindex="0" role="button" aria-label="View ' + esc(it.name) + '" data-name="' + esc((it.name + " " + name).toLowerCase()) + '" data-veg="' + (veg ? "1" : "0") +
          '" data-item="' + esc(it.name) + '" data-price="' + esc(it.price) + '" data-desc="' + esc(it.desc || "") +
          '" data-cat="' + esc(name) + '" data-note="' + esc(NOTES[id] || "") + '" data-img="' + esc(img) +
          '" data-badges="' + esc((veg ? "Veg " : "") + (spicy ? "Spicy" : "")) + '">' +
          '<div class="item-main"><div class="row"><span class="nm">' + esc(it.name) +
          (veg ? ' <span class="badge veg">Veg</span>' : "") + (spicy ? ' <span class="badge spicy">Spicy</span>' : "") +
          '</span><span class="pr">' + esc(it.price) + "</span></div>" +
          (it.desc ? '<p class="ds">' + esc(it.desc) + "</p>" : "") +
          '<span class="tap-hint">Tap for photo &amp; details</span><button class="add-btn" type="button" data-add="' + esc(it.name) + '" data-price="' + esc(it.price) + '">+ Add</button></div></li>';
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

  /* ===== Beautify + ordering plug-in + cart (Dec 23 2026) ===== */
  function orderButtons(cls) {
    var menuHref = new URL("menu/", root).href;
    return '<a class="btn orange" href="' + menuHref + '">Order from the menu</a>' +
      '<a class="btn light" href="' + ORDER_CONFIG.direct + '" target="_blank" rel="noopener">Checkout online</a>' +
      '<span class="order-alt">Also on <a href="' + ORDER_CONFIG.doordash + '" target="_blank" rel="noopener">DoorDash</a> · <a href="' + ORDER_CONFIG.ubereats + '" target="_blank" rel="noopener">Uber Eats</a></span>';
  }
  each(".order-plugin", function (el) { el.innerHTML = orderButtons(); });
  each("a.order-link", function (a) { a.href = ORDER_CONFIG.direct; });

  // sticky mobile bar
  var bar = document.createElement("nav");
  bar.className = "sticky-bar"; bar.setAttribute("aria-label", "Quick actions");
  bar.innerHTML = '<a href="' + ORDER_CONFIG.phone + '">Call</a><a class="sb-order" href="' + ORDER_CONFIG.direct + '" target="_blank" rel="noopener">Order</a><a href="' + ORDER_CONFIG.maps + '" target="_blank" rel="noopener">Directions</a>';
  document.body.appendChild(bar);

  // scroll reveal
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .12 });
    each("section,.card,.photos figure", function (el) { el.classList.add("reveal"); io.observe(el); });
  }

  // cart demo
  var cart = {};
  var fab = document.createElement("button"); fab.className = "cart-fab"; fab.type = "button"; fab.hidden = true;
  var drawer = document.createElement("div"); drawer.className = "cart-drawer"; drawer.hidden = true;
  document.body.appendChild(fab); document.body.appendChild(drawer);
  function money(n) { return "$" + n.toFixed(2); }
  function renderCart() {
    var names = Object.keys(cart), count = 0, total = 0;
    names.forEach(function (n) { count += cart[n].qty; total += cart[n].qty * cart[n].price; });
    fab.hidden = !count; fab.textContent = "Cart · " + count + " · " + money(total);
    drawer.innerHTML = '<button class="cart-x" type="button" aria-label="Close cart">✕</button><h2>Your order</h2>' +
      (names.length ? names.map(function (n) {
        return '<div class="cart-row"><span>' + esc(n) + '</span><span><button data-dec="' + esc(n) + '">−</button> ' + cart[n].qty +
          ' <button data-inc="' + esc(n) + '">+</button></span><b>' + money(cart[n].qty * cart[n].price) + "</b></div>";
      }).join("") + '<p class="cart-total">Subtotal ' + money(total) + '</p><a class="btn orange cart-checkout" href="' + ORDER_CONFIG.direct + '" target="_blank" rel="noopener">Checkout — ' + money(total) + '</a>' +
      '<p class="order-alt dark">Prefer delivery apps? <a href="' + ORDER_CONFIG.doordash + '" target="_blank" rel="noopener">DoorDash</a> · <a href="' + ORDER_CONFIG.ubereats + '" target="_blank" rel="noopener">Uber Eats</a></p>'
      : "<p>Your cart is empty — tap + Add on any dish.</p>");
  }
  fab.addEventListener("click", function () { drawer.hidden = false; renderCart(); });
  drawer.addEventListener("click", function (e) {
    var t = e.target;
    if (t.className === "cart-x") drawer.hidden = true;
    var inc = t.getAttribute && t.getAttribute("data-inc"), dec = t.getAttribute && t.getAttribute("data-dec");
    if (inc && cart[inc]) cart[inc].qty++;
    if (dec && cart[dec]) { cart[dec].qty--; if (!cart[dec].qty) delete cart[dec]; }
    if (inc || dec) renderCart();
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-add]") : null;
    if (!b) return;
    var n = b.getAttribute("data-add"), pr = parseFloat(String(b.getAttribute("data-price")).replace(/[^0-9.]/g, "")) || 0;
    cart[n] = cart[n] || { qty: 0, price: pr }; cart[n].qty++;
    b.textContent = "Added ✓"; setTimeout(function () { b.textContent = "+ Add"; }, 900);
    renderCart();
  });

  // menu search + veg filter (injected above menu list)
  if (page === "menu") {
    var list = document.getElementById("menu-list");
    if (list) {
      var tools = document.createElement("div"); tools.className = "menu-tools wrap";
      tools.innerHTML = '<input type="search" id="menu-search" placeholder="Search butter chicken, biryani, lassi…" aria-label="Search menu">' +
        '<label class="veg-toggle"><input type="checkbox" id="veg-only"> Veg only</label>';
      list.parentNode.insertBefore(tools, list);
      function filter() {
        var q = document.getElementById("menu-search").value.toLowerCase().trim();
        var veg = document.getElementById("veg-only").checked;
        each("#menu-list .item", function (li) {
          var show = (!q || li.getAttribute("data-name").indexOf(q) !== -1) && (!veg || li.getAttribute("data-veg") === "1");
          li.style.display = show ? "" : "none";
        });
        each("#menu-list .mcat", function (sec) {
          var any = Array.prototype.some.call(sec.querySelectorAll(".item"), function (li) { return li.style.display !== "none"; });
          sec.style.display = any ? "" : "none";
        });
      }
      tools.addEventListener("input", filter);
    }
  }


  // ===== Indian store accents: diya, spice bowl, chili, marigold =====
  var ICONS = [
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path class="diya-flame" d="M24 4c3 4 4.5 7 4.5 10a4.5 4.5 0 1 1-9 0C19.5 11 21 8 24 4z" fill="#F5821F"/><path d="M24 10c1.4 1.8 2 3.2 2 4.6a2 2 0 1 1-4 0c0-1.4.6-2.8 2-4.6z" fill="#FFD27A"/><path d="M6 26h36c-1.6 7.5-8.6 13-18 13S7.6 33.5 6 26z" fill="currentColor"/><path d="M4 26c6-2.4 13-3.6 20-3.6S38 23.6 44 26c-6 2-13 3-20 3S10 28 4 26z" fill="#C8202A"/><rect x="17" y="41" width="14" height="3" rx="1.5" fill="currentColor"/></svg>',
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 24h32c-.8 8.6-7.4 15-16 15S8.8 32.6 8 24z" fill="currentColor"/><path d="M10 24c2.4-4.8 7.6-7.4 14-7.4S35.6 19.2 38 24c-4.4 1.7-9.2 2.6-14 2.6S14.4 25.7 10 24z" fill="#F5821F"/><circle cx="18" cy="20" r="1.8" fill="#C8202A"/><circle cx="25" cy="18.6" r="1.8" fill="#FFD27A"/><circle cx="31" cy="20.4" r="1.8" fill="#6E9F34"/><rect x="17" y="41" width="14" height="3" rx="1.5" fill="currentColor"/></svg>',
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M34 8c2-2.6 5-4 8-4-.6 3-2 5.6-4.4 7.4C39 14 39.6 17 39 20c-1.8-3.4-3.4-7.4-5-12z" fill="#2E7D32"/><path d="M35 11C28 13 16 24 12 34c-1.6 4-1 8 1.6 9.4C16 44.6 20 43 24 39c8-8 12-19 11-28z" fill="#C8202A"/><path d="M31 16c-5 2.4-12 10-15 17" fill="none" stroke="#FF8A7A" stroke-width="2.4" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="#F5821F"><circle cx="24" cy="10" r="6"/><circle cx="36" cy="17" r="6"/><circle cx="36" cy="31" r="6"/><circle cx="24" cy="38" r="6"/><circle cx="12" cy="31" r="6"/><circle cx="12" cy="17" r="6"/></g><circle cx="24" cy="24" r="7" fill="#FFD27A"/><circle cx="24" cy="24" r="3" fill="#C8202A"/></svg>'
  ];
  function accentRow(i, cls) {
    var d = document.createElement("div");
    d.className = "accent-row" + (cls ? " " + cls : ""); d.setAttribute("aria-hidden", "true");
    d.innerHTML = ICONS[i % ICONS.length]; return d;
  }
  each(".sec-head", function (el, i) { el.parentNode.insertBefore(accentRow(i), el); });
  each(".about-band .about-copy", function (el) { el.insertBefore(accentRow(0, "on-green"), el.firstChild); });
  each(".mcat-head", function (el, i) {
    var s = document.createElement("span"); s.className = "mcat-accent"; s.setAttribute("aria-hidden", "true");
    s.innerHTML = ICONS[i % ICONS.length]; el.appendChild(s);
  });
  each(".foot-bottom", function (el) { el.parentNode.insertBefore(accentRow(3, "foot-accent"), el); });

  // ===== Item detail widget: tap a menu item -> photo, details, qty, add =====
  function addToCart(n, pr, qty) {
    cart[n] = cart[n] || { qty: 0, price: pr }; cart[n].qty += qty; renderCart();
  }
  var modal = document.createElement("div"); modal.className = "item-modal"; modal.hidden = true;
  modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true");
  document.body.appendChild(modal);
  var modalQty = 1, modalItem = null;
  function openModal(li) {
    modalItem = { name: li.getAttribute("data-item"), price: parseFloat(String(li.getAttribute("data-price")).replace(/[^0-9.]/g, "")) || 0 };
    modalQty = 1;
    var desc = li.getAttribute("data-desc"), note = li.getAttribute("data-note"), badges = li.getAttribute("data-badges").trim();
    modal.innerHTML = '<div class="modal-card"><button class="cart-x" type="button" aria-label="Close">✕</button>' +
      (li.getAttribute("data-img") ? '<img class="modal-img" src="' + esc(li.getAttribute("data-img")) + '" alt="' + esc(modalItem.name) + '">' : "") +
      '<div class="modal-accent" aria-hidden="true">' + ICONS[0] + '</div><p class="modal-cat">' + esc(li.getAttribute("data-cat")) + (badges ? ' · ' + esc(badges) : "") + '</p>' +
      '<h2>' + esc(modalItem.name) + '</h2>' +
      '<p class="modal-desc">' + esc(desc || "Prepared fresh daily on premises with freshly ground herbs and spices, exactly as in our own homes.") + '</p>' +
      (note ? '<p class="modal-note">' + esc(note) + '</p>' : "") +
      '<div class="modal-row"><span class="modal-price">' + money(modalItem.price) + '</span>' +
      '<span class="qty"><button type="button" data-q="-1" aria-label="Less">−</button><b id="modal-qty">1</b><button type="button" data-q="1" aria-label="More">+</button></span></div>' +
      '<button class="btn orange modal-add" type="button">Add to order · <span id="modal-total">' + money(modalItem.price) + '</span></button></div>';
    modal.hidden = false; document.body.style.overflow = "hidden";
  }
  function closeModal() { modal.hidden = true; document.body.style.overflow = ""; }
  modal.addEventListener("click", function (e) {
    if (e.target === modal || e.target.className === "cart-x") closeModal();
    var q = e.target.getAttribute && e.target.getAttribute("data-q");
    if (q) { modalQty = Math.max(1, modalQty + parseInt(q, 10));
      document.getElementById("modal-qty").textContent = modalQty;
      document.getElementById("modal-total").textContent = money(modalItem.price * modalQty); }
    if (e.target.closest && e.target.closest(".modal-add")) {
      addToCart(modalItem.name, modalItem.price, modalQty); closeModal(); drawer.hidden = false; renderCart(); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeModal(); drawer.hidden = true; } });
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[data-add]")) return;
    var li = e.target.closest ? e.target.closest(".item[data-item]") : null;
    if (li) openModal(li);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.classList && e.target.classList.contains("item")) openModal(e.target);
  });
})();
