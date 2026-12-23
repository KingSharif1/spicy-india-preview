/* ==========================================================================
   Spicy India — site behaviour.
   Content lives in data/site.json, data/menu.json and data/photos.json so the
   restaurant can edit hours, dishes and prices without touching any HTML.
   ========================================================================== */

/* ===========================================================================
   ORDER PLUG-IN CONFIG
   One place to point every Order button, the cart checkout and the sticky
   mobile bar. Change a link here and the whole site follows.

   `direct` is Spicy India's own ordering site, orderspicyindia.com, which runs
   on Menufy (restaurant.menufy.com). Menufy bills a flat rate rather than a
   share of each ticket, so an order placed there keeps its value with the
   restaurant and the customer stays on the restaurant's own guest list. The
   marketplaces below take roughly 20–30% of every order they carry.

   Nothing about Menufy needs replacing — this site's job is to send more
   orders into it instead of into the apps. If the ordering provider ever
   changes, repoint `direct` and every button on the site moves with it.

   LATER (API lane, not wired today): our own in-page checkout posting to
   DoorDash Drive or Uber Direct for dispatch-only delivery. That needs a
   server to hold the API credentials and a webhook for driver status, so it is
   a follow-up, not part of this preview. The cart below already keeps plain
   line items so it can POST to that endpoint, or to Menufy, unchanged.
   =========================================================================== */
var ORDER_CONFIG = {
  direct:   "https://www.orderspicyindia.com/",     // Menufy-powered, flat rate
  directName: "Menufy",
  doordash: "https://www.doordash.com/store/spicy-india-27898248/",
  ubereats: "https://www.ubereats.com/store/spicy-india/Wmg-VqeCQZupFC08K5V_Sw",
  phone:    "tel:+13252154770",
  maps:     "https://www.google.com/maps/search/?api=1&query=Spicy+India+243+W+Stamford+St+Abilene+TX+79601",
  // Shown in the ordering section so the owner can see the economics.
  fees: { marketplacePct: 25, sampleOrder: 40 }
};

(function () {
  "use strict";

  var ROOT = new URL("../", document.currentScript.src);
  var PAGE = document.body.getAttribute("data-page") || "home";
  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------- utils */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function slug(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }
  function titleCase(s) {
    var t = s === s.toUpperCase()
      ? s.toLowerCase().replace(/(^|[\s\-(\/])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); })
      : s;
    return t.replace(/ - /g, " \u2014 ");   // the printed menu sets these as dashes
  }
  function money(n) { return "$" + n.toFixed(2); }
  function num(s) { return parseFloat(String(s).replace(/[^0-9.]/g, "")) || 0; }
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function getJSON(path) {
    return fetch(new URL(path, ROOT), { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(path + " " + r.status);
      return r.json();
    });
  }

  /* ----------------------------------------------------------------- icons
     One consistent set: 24px box, 1.7 stroke, rounded joins, drawn for this
     restaurant (diya, chilli, mortar, leaf, paisley, mandala) plus the few
     interface marks. No stock icon font. */
  var ICON = {
    diya: '<path d="M12 2.6c2.1 2.9 3.2 5 3.2 6.9a3.2 3.2 0 1 1-6.4 0c0-1.9 1.1-4 3.2-6.9Z"/><path d="M3.4 14.2h17.2c-.8 4.1-4.2 6.6-8.6 6.6s-7.8-2.5-8.6-6.6Z"/><path d="M2.4 14.2c3-1.1 6.3-1.7 9.6-1.7s6.6.6 9.6 1.7"/>',
    chilli: '<path d="M16.6 3.4c1-1.1 2.3-1.7 3.9-1.8-.2 1.7-.9 3.1-2.1 4.2"/><path d="M18.4 5.8c.4 2-.1 4.4-1.4 6.9-2 3.9-5.2 7-8.4 8.5-1.9.9-3.6.4-4.3-1-.8-1.6.1-3.6 2.1-5.8C9.5 11.2 14 7.3 18.4 5.8Z"/>',
    mortar: '<path d="M4 9.5h16c-.5 4.4-3.8 7.4-8 7.4s-7.5-3-8-7.4Z"/><path d="M9.5 20.8h5"/><path d="M12 16.9v3.9"/><path d="M14.5 9.5 19.6 3"/><path d="M17.6 2.1 21.4 4.6"/>',
    leaf: '<path d="M20.6 3.4c.9 9.4-4.6 15.6-12.1 15.6H4.3C4.3 10.4 10 3.4 20.6 3.4Z"/><path d="M3 21c1.4-4 4.6-7.6 8.8-10.2"/>',
    paisley: '<path d="M7 21c-3.4-3-4-7.6-1.4-11C8 6.7 12.4 5.6 15.9 7.3c3 1.5 4 4.8 2.3 7.2-1.5 2.1-4.4 2.5-6.2 1-1.5-1.3-1.5-3.3-.2-4.4 1-.9 2.5-.7 3.1.3"/><circle cx="12.3" cy="14.2" r="1.1"/>',
    mandala: '<circle cx="12" cy="12" r="3.1"/><circle cx="12" cy="12" r="8.4" stroke-dasharray="1.6 3.4"/><path d="M12 1.6c1.9 2.8 1.9 5.2 0 8-1.9-2.8-1.9-5.2 0-8ZM12 22.4c-1.9-2.8-1.9-5.2 0-8 1.9 2.8 1.9 5.2 0 8ZM1.6 12c2.8-1.9 5.2-1.9 8 0-2.8 1.9-5.2 1.9-8 0ZM22.4 12c-2.8 1.9-5.2 1.9-8 0 2.8-1.9 5.2-1.9 8 0Z"/>',
    marigold: '<circle cx="12" cy="12" r="3"/><path d="M12 2.4c1.6 1.9 1.6 4.3 0 6.2-1.6-1.9-1.6-4.3 0-6.2ZM12 21.6c-1.6-1.9-1.6-4.3 0-6.2 1.6 1.9 1.6 4.3 0 6.2ZM2.4 12c1.9-1.6 4.3-1.6 6.2 0-1.9 1.6-4.3 1.6-6.2 0ZM21.6 12c-1.9 1.6-4.3 1.6-6.2 0 1.9-1.6 4.3-1.6 6.2 0ZM5.2 5.2c2.4.5 3.9 2.3 4.3 4.9-2.5-.5-4-2.3-4.3-4.9ZM18.8 18.8c-2.4-.5-3.9-2.3-4.3-4.9 2.5.5 4 2.3 4.3 4.9ZM18.8 5.2c-.4 2.6-1.9 4.4-4.3 4.9.4-2.6 1.9-4.4 4.3-4.9ZM5.2 18.8c.4-2.6 1.9-4.4 4.3-4.9-.4 2.6-1.9 4.4-4.3 4.9Z"/>',
    // tandoor: the clay oven, with bread on the wall and fire below
    naan: '<path d="M5.6 21.4 4.2 9.6h15.6l-1.4 11.8Z"/><path d="M3.4 9.6C3.4 6 7.2 3.1 12 3.1s8.6 2.9 8.6 6.5"/><path d="M8.2 9.6c0-1.6 1.7-2.9 3.8-2.9s3.8 1.3 3.8 2.9"/><path d="M12 18.6c1.6 0 2.9-1.2 2.9-2.7 0-2-2.9-4.4-2.9-4.4s-2.9 2.4-2.9 4.4c0 1.5 1.3 2.7 2.9 2.7Z"/>',
    clock: '<circle cx="12" cy="12" r="9.2"/><path d="M12 6.6V12l3.6 2.2"/>',
    pin: '<path d="M20 10.4c0 5.6-8 11.4-8 11.4s-8-5.8-8-11.4a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10.2" r="2.8"/>',
    phone: '<path d="M21.3 16.9v2.7a1.8 1.8 0 0 1-2 1.8 17.9 17.9 0 0 1-7.8-2.8 17.6 17.6 0 0 1-5.4-5.4A17.9 17.9 0 0 1 3.3 5.3a1.8 1.8 0 0 1 1.8-2h2.7a1.8 1.8 0 0 1 1.8 1.6c.1 1 .3 1.9.6 2.8a1.8 1.8 0 0 1-.4 1.9l-1.1 1.1a14.4 14.4 0 0 0 5.4 5.4l1.1-1.1a1.8 1.8 0 0 1 1.9-.4c.9.3 1.8.5 2.8.6a1.8 1.8 0 0 1 1.6 1.8Z"/>',
    bag: '<path d="M4.6 7.6h14.8l1 13H3.6l1-13Z"/><path d="M8.4 7.6V6a3.6 3.6 0 0 1 7.2 0v1.6"/>',
    star: '<path d="m12 2.8 2.9 5.8 6.4.9-4.6 4.5 1.1 6.4-5.8-3-5.8 3 1.1-6.4-4.6-4.5 6.4-.9Z" fill="currentColor" stroke="none"/>',
    arrowR: '<path d="M4 12h15.5"/><path d="m13.2 5.4 6.3 6.6-6.3 6.6"/>',
    arrowL: '<path d="M20 12H4.5"/><path d="m10.8 5.4-6.3 6.6 6.3 6.6"/>',
    close: '<path d="m5 5 14 14M19 5 5 19"/>',
    search: '<circle cx="11" cy="11" r="7.2"/><path d="m16.4 16.4 4.6 4.6"/>',
    cursor: '<path d="M5.5 3.2 19 11.5l-5.6 1.3-2.5 5.3Z"/>',
    heat: '<path d="M12 21.4c3.2 0 5.8-2.5 5.8-5.6 0-4.3-5.8-9.2-5.8-9.2S6.2 11.5 6.2 15.8c0 3.1 2.6 5.6 5.8 5.6Z"/><path d="M12 17.8c1.1 0 2-.9 2-1.9 0-1.4-2-3.2-2-3.2s-2 1.8-2 3.2c0 1 .9 1.9 2 1.9Z"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICON[name] || "") + "</svg>";
  }
  window.SI_ICON = icon;

  // Fill any <i data-icon="pin"></i> placeholders left in the HTML.
  function paintIcons(ctx) {
    $$("[data-icon]", ctx).forEach(function (n) {
      if (n.getAttribute("data-icon-done")) return;
      n.innerHTML = icon(n.getAttribute("data-icon"));
      n.setAttribute("data-icon-done", "1");
    });
  }
  paintIcons();

  /* ------------------------------------------------------- glossary / gloss
     Plain-English for the Indian terms on the menu. Shown on hover and on tap
     so nobody has to guess what they are ordering. */
  var GLOSS = {
    "appetizers - vegetarian": ["Appetizers — Vegetarian", "Small fried and chaat starters, all meat-free."],
    "biriyani": ["Biryani", "Basmati rice layered with meat or vegetables, sealed and slow-cooked so the steam does the work."],
    "kebabs": ["Kebabs", "Marinated meat cooked on skewers in the tandoor, the clay oven."],
    "entrees - vegetarian curries": ["Vegetarian Curries", "Main-course curries without meat. Served with basmati rice."],
    "entrees - non-vegetarian curries": ["Non-Vegetarian Curries", "Main-course curries with chicken, goat, lamb, fish or shrimp. Served with basmati rice."],
    "indo chinese - fried rice": ["Indo-Chinese — Fried Rice", "Chinese cooking as it is made in India: soy, chilli and garlic over rice."],
    "indo chinese - noodles": ["Indo-Chinese — Noodles", "Stir-fried noodles, Indian-Chinese style."],
    "south indian rice": ["South Indian Rice", "Everyday rice dishes from the south — tempered with mustard seed, curry leaf and lentils."],
    "breads": ["Breads", "Naan, baked fresh to order against the wall of the tandoor."],
    "drinks": ["Drinks", "Lassi, chai, coffee and soft drinks."],
    "mango lassi": ["Drinks", "Lassi, chai, coffee and soft drinks."],
    "desserts": ["Desserts", "Sweets to finish."],
    // dish terms
    "samosa": ["Samosa", "A crisp pastry triangle filled with spiced potato and peas."],
    "pakora": ["Pakora", "Vegetables dipped in spiced chickpea batter and fried."],
    "dum": ["Dum", "Sealed-pot cooking — the lid is closed so nothing escapes but steam."],
    "tikka": ["Tikka", "Boneless pieces marinated in yogurt and spice, cooked in the tandoor."],
    "masala": ["Masala", "A blend of ground spices, and the sauce built on it."],
    "korma": ["Korma", "A mild, rich sauce thickened with nuts and cream."],
    "vindaloo": ["Vindaloo", "Hot and sour — vinegar, garlic and chilli."],
    "rogan josh": ["Rogan Josh", "A Kashmiri braise, deep red from chilli and warm with ginger."],
    "chettinad": ["Chettinad", "A fiery pepper-and-spice style from Tamil Nadu."],
    "gongura": ["Gongura", "Sorrel leaves — tart and green, an Andhra signature."],
    "gutti vankaya": ["Gutti Vankaya", "Small eggplants stuffed with a peanut-and-spice paste, Andhra style."],
    "dal": ["Dal", "Lentils, simmered soft and finished with spiced hot ghee."],
    "tadka": ["Tadka", "The final flourish: whole spices bloomed in hot ghee and poured over."],
    "paneer": ["Paneer", "Fresh Indian cheese that holds its shape when cooked."],
    "palak": ["Palak", "Spinach."],
    "mutter": ["Mutter", "Green peas."],
    "aloo": ["Aloo", "Potato."],
    "gobi": ["Gobi", "Cauliflower."],
    "saag": ["Saag", "Cooked leafy greens, usually spinach."],
    "kadai": ["Kadai", "Cooked in a kadai, the Indian wok — onion, pepper, tomato."],
    "naan": ["Naan", "Leavened flatbread slapped onto the tandoor wall to bake."],
    "kulcha": ["Kulcha", "A soft stuffed flatbread."],
    "lassi": ["Lassi", "A blended yogurt drink, sweet or salted."],
    "gulab jamun": ["Gulab Jamun", "Warm milk-dough dumplings soaked in cardamom syrup."],
    "rasmalai": ["Rasmalai", "Soft cheese discs resting in sweet, saffron-scented milk."],
    "gajar halwa": ["Gajar Halwa", "Carrots slow-cooked down with milk, sugar and ghee."],
    "manchurian": ["Manchurian", "Fried vegetable balls tossed in a garlicky Indo-Chinese sauce."],
    "hariyali": ["Hariyali", "Green — a mint and coriander marinade."],
    "malai": ["Malai", "Cream."],
    "sheek": ["Seekh", "Minced meat moulded onto a skewer and grilled."],
    "chat": ["Chaat", "Street-food snacks: crisp, sour, sweet and hot all at once."],
    "bhele poori": ["Bhel Puri", "Puffed rice tossed with chutney, onion and crisp noodles."],
    "papidi chat": ["Papdi Chaat", "Crisp wafers under yogurt, chutney and spice."],
    "curd rice": ["Curd Rice", "Rice folded through yogurt — the cooling end to a southern meal."],
    "mirch ka salan": ["Mirch Ka Salan", "Chillies in a peanut, sesame and coconut gravy."],
    "raitha": ["Raita", "Yogurt with cucumber or onion, served to cool the heat."],
    "salan": ["Salan", "A nutty, tangy gravy served alongside biryani."],
    "cut mirchi": ["Cut Mirchi", "Long green chillies, battered and fried, cut into pieces."],
    "channa": ["Channa", "Chickpeas."],
    "makhani": ["Makhani", "Buttery — a tomato and butter sauce."],
    "methi": ["Methi", "Fenugreek leaves, faintly bitter and aromatic."],
    "okra": ["Okra", "Bhindi — green pods cooked until they lose their stickiness."],
    "kofta": ["Kofta", "Dumplings of vegetable or cheese in sauce."],
    "tandoori": ["Tandoori", "Cooked in the tandoor, a clay oven fired very hot."],
    "biryani": ["Biryani", "Basmati rice layered with meat or vegetables and slow-cooked sealed."]
  };
  function glossFor(text) {
    var k = String(text).toLowerCase().trim();
    if (GLOSS[k]) return GLOSS[k];
    var best = null;
    Object.keys(GLOSS).forEach(function (term) {
      if (term.length < 4) return;
      if (k.indexOf(term) !== -1 && (!best || term.length > best.length)) best = term;
    });
    return best ? GLOSS[best] : null;
  }

  /* ----------------------------------------------------------------- hours
     One schedule. Business hours and carryout hours are the same times, so the
     site shows a single card; carryout only differs in that the kitchen stops
     taking carryout a little before close, which is stated as a note. */
  var SITE = null, PHOTOS = { items: {} };
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  function nowCT() {
    return new Date(new Date().toLocaleString("en-US", { timeZone: "America/Chicago" }));
  }
  function dayMatches(label, dayIdx) {
    var name = DAYS[dayIdx];
    if (label.indexOf(name) !== -1) return true;
    var range = label.split(/\s*[–-]\s*/);
    if (range.length === 2) {
      var a = DAYS.indexOf(range[0].trim()), b = DAYS.indexOf(range[1].trim());
      if (a !== -1 && b !== -1) {
        if (a <= b) return dayIdx >= a && dayIdx <= b;
        return dayIdx >= a || dayIdx <= b;   // wraps the week
      }
    }
    return false;
  }
  function parseTime(t) {
    var m = /(\d{1,2})(?::(\d{2}))?\s*([AP])/i.exec(t);
    if (!m) return null;
    var h = parseInt(m[1], 10) % 12;
    if (m[3].toUpperCase() === "P") h += 12;
    return h * 60 + (m[2] ? parseInt(m[2], 10) : 0);
  }
  function todayRow(rows, dayIdx) {
    for (var i = 0; i < rows.length; i++) if (dayMatches(rows[i].days, dayIdx)) return rows[i];
    return null;
  }
  function openState() {
    var rows = (SITE && SITE.businessHours) || [];
    var n = nowCT(), day = n.getDay(), mins = n.getHours() * 60 + n.getMinutes();
    var row = todayRow(rows, day);
    if (!row || row.closed) {
      var next = null;
      for (var i = 1; i <= 7; i++) {
        var r = todayRow(rows, (day + i) % 7);
        if (r && !r.closed) { next = { day: DAYS[(day + i) % 7], row: r, inDays: i }; break; }
      }
      return { open: false, text: next
        ? "Closed today · Open " + (next.inDays === 1 ? "tomorrow" : next.day) + " from " + String(next.row.times[0]).split(/\s*[–-]\s*/)[0]
        : "Closed today" };
    }
    for (var j = 0; j < row.times.length; j++) {
      var parts = String(row.times[j]).split(/\s*[–-]\s*/);
      var a = parseTime(parts[0]), b = parseTime(parts[1]);
      if (a == null || b == null) continue;
      if (mins >= a && mins < b) {
        return { open: true, text: "Open now · until " + parts[1].trim().replace(":00", "") };
      }
      if (mins < a) {
        return { open: false, text: "Opens today at " + parts[0].trim().replace(":00", "") };
      }
    }
    return { open: false, text: "Closed for today · Open tomorrow from 11 AM" };
  }
  function hoursTable(rows) {
    var day = nowCT().getDay();
    return '<table class="hours"><tbody>' + rows.map(function (r) {
      var today = dayMatches(r.days, day);
      var cls = (r.closed ? "is-closed " : "") + (today ? "is-today" : "");
      var t = r.closed ? "Closed" : (r.times || []).map(esc).join("<br>");
      return '<tr' + (cls.trim() ? ' class="' + cls.trim() + '"' : "") + "><td>" + esc(r.days) +
        (today ? ' <span class="sr-only">(today)</span>' : "") + "</td><td>" + t + "</td></tr>";
    }).join("") + "</tbody></table>";
  }

  function applySite(s) {
    SITE = s;
    $$("a.order-link").forEach(function (a) { a.href = ORDER_CONFIG.direct; });
    $$("[data-phone]").forEach(function (n) {
      n.textContent = s.phone;
      if (n.tagName === "A") n.href = "tel:" + s.phoneTel;
    });
    $$("a[data-call]").forEach(function (a) { a.href = "tel:" + s.phoneTel; });
    $$("[data-address]").forEach(function (n) { n.textContent = s.address; });
    $$("[data-city]").forEach(function (n) { n.textContent = s.city; });
    $$("[data-address-full]").forEach(function (n) { n.textContent = s.address + ", " + s.city; });
    $$("a[data-maps]").forEach(function (a) { a.href = s.mapsUrl; });
    $$("[data-closed-note]").forEach(function (n) { n.textContent = s.closedNote; });
    $$("[data-hero-hours]").forEach(function (n) { n.textContent = s.heroHours; });
    if (s.businessHours) {
      $$("[data-hours]").forEach(function (n) { n.innerHTML = hoursTable(s.businessHours); });
      var st = openState();
      $$("[data-status]").forEach(function (n) {
        n.classList.toggle("is-closed", !st.open);
        var label = $("[data-status-text]", n) || n;
        label.textContent = st.text;
      });
    }
  }

  /* ------------------------------------------------------------------ cart
     Line items keyed by dish name. Kept in sessionStorage so a tap-through to
     the menu and back does not lose the order. The shape is deliberately plain
     so it can be POSTed to a real checkout later without rework. */
  var cart = {};
  try { cart = JSON.parse(sessionStorage.getItem("si-cart") || "{}"); } catch (e) { cart = {}; }

  var fab = el("button", "cart-fab");
  fab.type = "button";
  fab.setAttribute("aria-label", "Open your order");
  document.body.appendChild(fab);

  var scrim = el("div", "sheet-scrim");
  scrim.hidden = true;
  document.body.appendChild(scrim);

  var sheet = el("div", "sheet");
  sheet.hidden = true;
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-modal", "true");
  document.body.appendChild(sheet);

  var lastFocus = null;
  function openSheet(html, label) {
    lastFocus = document.activeElement;
    sheet.innerHTML = '<div class="sheet-inner">' +
      '<button class="sheet-x" type="button" aria-label="Close">' + icon("close") + "</button>" + html + "</div>";
    sheet.setAttribute("aria-label", label || "Dialog");
    scrim.hidden = false; sheet.hidden = false;
    document.documentElement.style.overflow = "hidden";
    requestAnimationFrame(function () {
      scrim.classList.add("is-open");
      sheet.classList.add("is-open");
      var f = $(".sheet-x", sheet); if (f) f.focus();
    });
    paintIcons(sheet);
  }
  function closeSheet() {
    scrim.classList.remove("is-open");
    sheet.classList.remove("is-open");
    document.documentElement.style.overflow = "";
    setTimeout(function () { scrim.hidden = true; sheet.hidden = true; }, 380);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  scrim.addEventListener("click", closeSheet);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !sheet.hidden) closeSheet();
    if (e.key === "Tab" && !sheet.hidden) {
      var f = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', sheet)
        .filter(function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  var _sy=null;
  sheet.addEventListener("touchstart",function(e){_sy=e.touches[0].clientY;},{passive:true});
  sheet.addEventListener("touchend",function(e){if(_sy!==null&&e.changedTouches[0].clientY-_sy>90)closeSheet();_sy=null;},{passive:true});
  sheet.addEventListener("click", function (e) {
    if (e.target === sheet) closeSheet();
    if (e.target.closest(".sheet-x")) closeSheet();
  });

  function cartCount() {
    return Object.keys(cart).reduce(function (a, k) { return a + cart[k].qty; }, 0);
  }
  function cartTotal() {
    return Object.keys(cart).reduce(function (a, k) { return a + cart[k].qty * cart[k].price; }, 0);
  }
  function saveCart() {
    try { sessionStorage.setItem("si-cart", JSON.stringify(cart)); } catch (e) { /* private mode */ }
  }
  function paintFab() {
    var c = cartCount();
    fab.innerHTML = icon("bag") + "<span>Your order</span><b>" + c + "</b>";
    fab.classList.toggle("is-visible", c > 0);
    paintIcons(fab);
  }
  function cartHTML() {
    var names = Object.keys(cart);
    if (!names.length) {
      return '<h2>Your order</h2><p class="cart-empty">Nothing in it yet. Tap any dish to see it, then add it here.</p>' +
        '<div class="cart-cta"><a class="btn btn--orange" href="' + new URL("menu/", ROOT).href + '">Browse the menu</a></div>';
    }
    var sub = cartTotal();
    return '<h2>Your order</h2>' + names.map(function (n) {
      var it = cart[n];
      return '<div class="cart-row"><div class="cart-row-main"><b>' + esc(n) + "</b><span>" + money(it.price) + " each</span></div>" +
        '<span class="stepper"><button type="button" data-dec="' + esc(n) + '" aria-label="One less ' + esc(n) + '">&minus;</button>' +
        "<b>" + it.qty + '</b><button type="button" data-inc="' + esc(n) + '" aria-label="One more ' + esc(n) + '">+</button></span>' +
        '<span class="cart-line-total">' + money(it.qty * it.price) + "</span></div>";
    }).join("") +
      '<div class="cart-totals"><div><span>Subtotal</span><b>' + money(sub) + "</b></div>" +
      "<div><span>Tax &amp; any fees</span><b>at checkout</b></div>" +
      '<div class="is-total"><span>Total so far</span><b>' + money(sub) + "</b></div></div>" +
      '<div class="cart-cta"><a class="btn btn--orange" href="' + ORDER_CONFIG.direct + '" target="_blank" rel="noopener">Check out direct</a>' +
      '<a class="btn btn--ghost" data-call href="' + ORDER_CONFIG.phone + '">Call the order in</a></div>' +
      '<p class="cart-fine">Checkout goes to orderspicyindia.com, the restaurant&rsquo;s own ordering site. ' +
      'Also on <a href="' + ORDER_CONFIG.doordash + '" target="_blank" rel="noopener">DoorDash</a> and ' +
      '<a href="' + ORDER_CONFIG.ubereats + '" target="_blank" rel="noopener">Uber Eats</a>.</p>';
  }
  function openCart() { openSheet(cartHTML(), "Your order"); }
  function refreshCart() {
    saveCart(); paintFab();
    if (!sheet.hidden && $(".cart-totals", sheet) !== null || (!sheet.hidden && $(".cart-empty", sheet))) {
      var inner = $(".sheet-inner", sheet);
      if (inner) {
        inner.innerHTML = '<button class="sheet-x" type="button" aria-label="Close">' + icon("close") + "</button>" + cartHTML();
        paintIcons(inner);
      }
    }
  }
  function addToCart(name, price, qty) {
    if (!cart[name]) cart[name] = { qty: 0, price: price };
    cart[name].qty += qty || 1;
    refreshCart();
  }
  fab.addEventListener("click", openCart);
  paintFab();

  var _sy=null;
  sheet.addEventListener("touchstart",function(e){_sy=e.touches[0].clientY;},{passive:true});
  sheet.addEventListener("touchend",function(e){if(_sy!==null&&e.changedTouches[0].clientY-_sy>90)closeSheet();_sy=null;},{passive:true});
  sheet.addEventListener("click", function (e) {
    var inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
    if (inc) { cart[inc.getAttribute("data-inc")].qty++; refreshCart(); }
    if (dec) {
      var k = dec.getAttribute("data-dec");
      if (--cart[k].qty <= 0) delete cart[k];
      refreshCart();
    }
  });

  // + Add buttons anywhere on the page
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-add]");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    addToCart(b.getAttribute("data-add"), num(b.getAttribute("data-price")), 1);
    var was = b.innerHTML;
    b.classList.add("is-added");
    b.innerHTML = "Added";
    setTimeout(function () { b.innerHTML = was; b.classList.remove("is-added"); }, 1100);
  });

  /* --------------------------------------------------------- item detail */
  function photoFor(name) { return (PHOTOS.items || {})[name] || null; }

  function detailHTML(d) {
    var p = photoFor(d.name);
    var media = p
      ? '<div class="detail-media"><img src="' + esc(new URL(p.file, ROOT).href) + '" alt="' + esc(d.name) +
        ' at Spicy India" width="' + (p.w || 1400) + '" height="' + (p.h || 1000) + '"></div>'
      : '<div class="detail-media"><div class="detail-art">' + icon(d.veg ? "leaf" : "diya") + "</div></div>";
    var tags = [];
    if (d.veg) tags.push('<span class="tag tag--veg">Vegetarian</span>');
    if (d.spicy) tags.push('<span class="tag tag--spicy">Spicy</span>');
    var g = glossFor(d.name);
    return media +
      '<p class="detail-cat">' + esc(d.cat || "Spicy India") + "</p>" +
      '<div class="detail"><h2>' + esc(d.name) + "</h2>" +
      (tags.length ? '<div class="detail-tags">' + tags.join("") + "</div>" : "") +
      '<p class="detail-desc">' + esc(d.desc || (g ? g[1] : "Prepared fresh on the premises with herbs and spices ground in-house — natural, no additives, no preservatives.")) + "</p>" +
      (d.desc && g ? '<p class="detail-desc"><strong>' + esc(g[0]) + "</strong> — " + esc(g[1]) + "</p>" : "") +
      (d.note ? '<p class="detail-note">' + esc(d.note) + "</p>" : "") +
      (p ? "" : '<p class="detail-unverified">We only show a photo when we have confirmed it is this exact dish. ' +
        "A photograph of this one is still being taken at the restaurant.</p>") +
      '<div class="detail-row"><span class="detail-price" data-detail-price>' + money(d.price) + "</span>" +
      '<span class="stepper"><button type="button" data-q="-1" aria-label="One less">&minus;</button>' +
      '<b data-qty>1</b><button type="button" data-q="1" aria-label="One more">+</button></span></div>' +
      '<button class="btn btn--orange" type="button" data-detail-add>Add to order</button>' +
      (p && p.credit ? '<p class="detail-credit">Photo: ' + esc(p.credit) + "</p>" : "") +
      "</div>";
  }
  var detailState = null;
  function openDetail(d) {
    detailState = { item: d, qty: 1 };
    openSheet(detailHTML(d), d.name);
  }
  var _sy=null;
  sheet.addEventListener("touchstart",function(e){_sy=e.touches[0].clientY;},{passive:true});
  sheet.addEventListener("touchend",function(e){if(_sy!==null&&e.changedTouches[0].clientY-_sy>90)closeSheet();_sy=null;},{passive:true});
  sheet.addEventListener("click", function (e) {
    if (!detailState) return;
    var q = e.target.closest("[data-q]");
    if (q) {
      detailState.qty = Math.max(1, detailState.qty + parseInt(q.getAttribute("data-q"), 10));
      $("[data-qty]", sheet).textContent = detailState.qty;
      $("[data-detail-price]", sheet).textContent = money(detailState.item.price * detailState.qty);
    }
    if (e.target.closest("[data-detail-add]")) {
      addToCart(detailState.item.name, detailState.item.price, detailState.qty);
      detailState = null;
      openCart();
    }
  });

  function dishFromEl(node) {
    return {
      name: node.getAttribute("data-item"),
      price: num(node.getAttribute("data-price")),
      desc: node.getAttribute("data-desc") || "",
      cat: node.getAttribute("data-cat") || "",
      note: node.getAttribute("data-note") || "",
      veg: node.getAttribute("data-veg") === "1",
      spicy: node.getAttribute("data-spicy") === "1"
    };
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-add]")) return;
    var node = e.target.closest("[data-item]");
    if (!node) return;
    e.preventDefault();
    openDetail(dishFromEl(node));
  });

  /* ------------------------------------------------------------ menu page */
  var NOTES = {
    "biriyani": "Served with raita or salan",
    "kebabs": "Served with plain naan",
    "entrees-vegetarian-curries": "Served with basmati rice",
    "entrees-non-vegetarian-curries": "Served with basmati rice",
    "indo-chinese-fried-rice": "Served with hot sauce",
    "indo-chinese-noodles": "Served with hot sauce"
  };
  var VEG_CATS = /vegetarian|breads|drinks|mango-lassi|desserts|south-indian|fried-rice|noodles/;
  function isVeg(catId, name) {
    if (/non-vegetarian/.test(catId)) return false;
    if (/chicken|goat|lamb|mutton|fish|shrimp|egg|kebab|meat|tandoori/i.test(name)) return false;
    return VEG_CATS.test(catId) || /^(Vegetable|Paneer|Palak|Dal|Aloo|Okra|Channa|Mutter|Malai Kofta|Mirch|Mushroom|Kadai Vegetable|Gutti|Gongura Dal|Samosa|Onion|Spinach|Gobi|Baby Corn|Chilli Paneer|Curd|Tamarind|Lemon|Bhele|Papidi)/.test(name);
  }
  function isSpicy(name) {
    return /chilli|chili|vindaloo|bullet|chettinad|mirchi|mirch ka|rogan josh/i.test(name);
  }

  // The ribbon: an orange banner with swallow-tail ends, drawn as SVG so the
  // shape is identical to the printed menu at any width.
  var BANNER={"appetizers-vegetarian":["samosa.jpg","paneer-pakora.jpg"],"appetizers-non-vegetarian":["chicken-tikka-kebab.jpg","sheek-kabab.jpg"],biryani:["spicy-india-chicken-dum-biryani.jpg","goat-dum-biryani.jpg"],"entrees-vegetarian-curries":["paneer-butter-masala.jpg","palak-paneer.jpg"],"entrees-non-vegetarian-curries":["butter-chicken.jpg","lamb-curry.jpg"],"indo-chinese-fried-rice":["vegetable-fried-rice.jpg","egg-fried-rice.jpg"],"indo-chinese-noodles":["vegetable-noodles.jpg","chicken-noodles.jpg"],breads:["butter-naan.jpg","garlic-naan.jpg"],drinks:["mango-lassi.jpg","coffee.jpg"],desserts:["gulab-jamun.jpg","rasmalai.jpg"],"south-indian-rice":["lemon-rice.jpg","tamarind-rice.jpg"],kebabs:["kebab-platter.jpg","hariyali-kebab.jpg"]};
  function bannerImgs(id){var k=BANNER[id]?id:(Object.keys(BANNER).find(function(x){return id.indexOf(x)>-1;})||"entrees-non-vegetarian-curries");var a=BANNER[k];
    return '<img class="ribbon-pic ribbon-pic--l" src="../assets/dishes/'+a[0]+'" alt="" loading="lazy" onerror="this.remove()">'+
           '<img class="ribbon-pic ribbon-pic--r" src="../assets/dishes/'+a[1]+'" alt="" loading="lazy" onerror="this.remove()">';}
  function ribbon(id, label, gloss) {
    var h = 62;
    return '<div class="ribbon">' + bannerImgs(id) +
      '<svg class="ribbon-shape" viewBox="0 0 600 ' + h + '" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
      '<path d="M0 0 H600 L578 ' + (h / 2) + ' L600 ' + h + ' H0 L22 ' + (h / 2) + ' Z" fill="#F4801C"/>' +
      '<path d="M0 3.4 H600" stroke="rgba(255,255,255,.45)" stroke-width="1.6" fill="none"/>' +
      '<path d="M0 ' + (h - 3.4) + ' H600" stroke="rgba(154,74,4,.35)" stroke-width="1.6" fill="none"/>' +
      "</svg>" +
      '<h2 class="ribbon-label" id="' + id + '-h">' +
        (gloss
          ? '<button class="gloss" type="button" aria-describedby="' + id + '-gloss">' + esc(label) +
            '<span class="gloss-pop" id="' + id + '-gloss" role="tooltip"><b>' + esc(gloss[0]) + "</b>" + esc(gloss[1]) + "</span></button>"
          : esc(label)) +
      "</h2></div>";
  }

  function renderMenu(menu) {
    var nav = $("#catnav-list"), out = $("#menu-list");
    if (!out) return;
    var navHTML = "", html = "", total = 0;

    menu.forEach(function (c, ci) {
      var id = slug(c.cat), name = titleCase(c.cat), g = glossFor(c.cat);
      navHTML += '<li><a href="#' + id + '"><em>' + String(ci + 1).padStart(2, "0") + "</em>" + esc(name) + "</a></li>";
      html += '<section class="mcat" id="' + id + '" aria-labelledby="' + id + '-h">' + ribbon(id, name, g) +
        (NOTES[id] ? '<p class="mcat-note">' + esc(NOTES[id]) + "</p>" : "") + '<ul class="items">';
      c.items.forEach(function (it) {
        total++;
        var veg = isVeg(id, it.name), spicy = isSpicy(it.name);
        var marks = "";
        if (veg) marks += '<span class="mark-veg" title="Vegetarian">' + icon("leaf") + "</span>";
        if (spicy) marks += '<span class="mark-spicy" title="Spicy">' + icon("heat") + "</span>";
        html += '<li><button class="item" type="button"' +
          ' data-item="' + esc(it.name) + '" data-price="' + esc(it.price) + '" data-desc="' + esc(it.desc || "") +
          '" data-cat="' + esc(name) + '" data-note="' + esc(NOTES[id] || "") + '" data-veg="' + (veg ? 1 : 0) +
          '" data-spicy="' + (spicy ? 1 : 0) + '" data-search="' + esc((it.name + " " + name + " " + (it.desc || "")).toLowerCase()) + '">' +
          '<span class="item-main"><span class="item-row"><span class="item-name">' + esc(it.name) +
          (marks ? '<span class="item-marks">' + marks + "</span>" : "") + "</span>" +
          '<span class="item-leader"></span><span class="item-price">' + esc(it.price) + "</span></span>" +
          (it.desc ? '<span class="item-desc">' + esc(it.desc) + "</span>" : "") +
          '</span><span class="item-go">' + icon("arrowR") + "</span></button></li>";
      });
      html += "</ul></section>";
    });

    if (nav) nav.innerHTML = navHTML;
    out.innerHTML = html;
    paintIcons(out);
    $$("[data-item-count]").forEach(function (n) { n.textContent = total; });
    if (nav) spyNav(nav);
    wireGloss(out);
    if (location.hash) {
      var t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (t) setTimeout(function () { t.scrollIntoView(); }, 60);
    }
    wireFilters(total);
  }

  // Tooltips: hover on desktop, tap on touch.
  function wireGloss(ctx) {
    $$(".gloss", ctx).forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        var open = b.classList.contains("is-open");
        $$(".gloss.is-open").forEach(function (o) { o.classList.remove("is-open"); });
        if (!open) b.classList.add("is-open");
      });
    });
  }
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".gloss")) $$(".gloss.is-open").forEach(function (o) { o.classList.remove("is-open"); });
  });

  function wireFilters(total) {
    var search = $("#menu-search"), veg = $("#veg-only"), count = $("[data-menu-count]");
    if (!search) return;
    function run() {
      var q = search.value.toLowerCase().trim(), vegOnly = veg && veg.checked, shown = 0;
      $$("#menu-list .item").forEach(function (b) {
        var ok = (!q || b.getAttribute("data-search").indexOf(q) !== -1) &&
                 (!vegOnly || b.getAttribute("data-veg") === "1");
        b.parentNode.hidden = !ok;
        if (ok) shown++;
      });
      $$("#menu-list .mcat").forEach(function (sec) {
        sec.hidden = !$$("li:not([hidden])", sec).length;
      });
      if (count) {
        count.textContent = shown === total
          ? "All " + total + " dishes, every price."
          : shown + " of " + total + " dishes";
      }
      var empty = $("#menu-empty");
      if (empty) empty.hidden = shown > 0;
    }
    search.addEventListener("input", run);
    if (veg) veg.addEventListener("change", run);
    run();
  }

  function spyNav(nav) {
    var links = $$("a", nav);
    var secs = links.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
    var current = -1, ticking = false;
    function update() {
      ticking = false;
      var head = $(".site-head"), bar = $(".catnav");
      var line = (head ? head.offsetHeight : 0) + (bar ? bar.offsetHeight : 0) + 40;
      var idx = 0;
      for (var i = 0; i < secs.length; i++) {
        if (secs[i] && !secs[i].hidden && secs[i].getBoundingClientRect().top <= line) idx = i;
      }
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) idx = secs.length - 1;
      if (idx === current) return;
      current = idx;
      links.forEach(function (a, i) {
        if (i === idx) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
      var a = links[idx], ul = nav;
      if (a) {
        var left = a.offsetLeft, right = left + a.offsetWidth;
        if (left < ul.scrollLeft + 16) ul.scrollTo({ left: Math.max(0, left - 16), behavior: REDUCED ? "auto" : "smooth" });
        else if (right > ul.scrollLeft + ul.clientWidth - 16) ul.scrollTo({ left: right - ul.clientWidth + 16, behavior: REDUCED ? "auto" : "smooth" });
      }
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* --------------------------------------------------------------- slider */
  function initSlider(root) {
    var track = $(".slider-track", root);
    if (!track) return;
    var prev = $("[data-slide-prev]", root), next = $("[data-slide-next]", root), dots = $(".slider-dots", root);
    var cards = $$(".slider-track > *", track);

    function step() {
      if (cards.length < 2) return track.clientWidth;
      return cards[1].offsetLeft - cards[0].offsetLeft;
    }
    function activeIndex() {
      var s = step() || 1;
      return Math.round(track.scrollLeft / s);
    }
    function paint() {
      var max = track.scrollWidth - track.clientWidth - 2;
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max;
      if (dots) {
        var i = activeIndex();
        $$("button", dots).forEach(function (d, di) {
          if (di === i) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current");
        });
      }
    }
    function go(dir) {
      track.scrollBy({ left: dir * step(), behavior: REDUCED ? "auto" : "smooth" });
    }
    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });
    if (dots) {
      dots.innerHTML = cards.map(function (c, i) {
        return '<button type="button" aria-label="Dish ' + (i + 1) + '"></button>';
      }).join("");
      dots.addEventListener("click", function (e) {
        var b = e.target.closest("button");
        if (!b) return;
        track.scrollTo({ left: $$("button", dots).indexOf(b) * step(), behavior: REDUCED ? "auto" : "smooth" });
      });
    }
    track.addEventListener("scroll", function () { requestAnimationFrame(paint); }, { passive: true });
    window.addEventListener("resize", paint);

    // Pointer drag, so the slider feels the same with a mouse as with a thumb.
    // Capture is taken only once a real drag starts — capturing on pointerdown
    // retargets the following click to the track and swallows taps on the
    // Add buttons inside the cards.
    var down = false, dragging = false, startX = 0, startScroll = 0, moved = 0, capturedId = null;
    var DRAG_SLOP = 6;
    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch") return;      // native momentum is better on touch
      down = true; dragging = false; moved = 0;
      startX = e.clientX; startScroll = track.scrollLeft;
    });
    track.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      moved = Math.abs(dx);
      if (!dragging && moved <= DRAG_SLOP) return;
      if (!dragging) {
        dragging = true;
        track.classList.add("is-dragging");
        try { track.setPointerCapture(e.pointerId); capturedId = e.pointerId; } catch (err) {}
      }
      track.scrollLeft = startScroll - dx;
    });
    function release() {
      if (!down) return;
      down = false;
      if (dragging) {
        track.classList.remove("is-dragging");
        var s = step() || 1;
        track.scrollTo({ left: Math.round(track.scrollLeft / s) * s, behavior: REDUCED ? "auto" : "smooth" });
        var swallow = function (ev) { ev.stopPropagation(); ev.preventDefault(); };
        track.addEventListener("click", swallow, { capture: true, once: true });
        setTimeout(function () { track.removeEventListener("click", swallow, { capture: true }); }, 0);
      }
      dragging = false;
      if (capturedId != null) { try { track.releasePointerCapture(capturedId); } catch (err) {} capturedId = null; }
    }
    track.addEventListener("pointerup", release);
    track.addEventListener("pointercancel", release);
    track.addEventListener("pointerleave", release);
    paint();
  }
  $$("[data-slider]").forEach(initSlider);

  /* ------------------------------------------------- 3D storefront model
     The photograph is what ships in the HTML. The model is loaded after the
     page is interactive and only swapped in once it has drawn a frame, so a
     phone that cannot run it keeps the photo and nobody waits on a download. */
  (function storefront3d() {
    var host = $("[data-store3d]");
    if (!host || !("IntersectionObserver" in window)) return;
    var started = false;
    var watch = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting || started) return;
      started = true;
      watch.disconnect();
      import(new URL("assets/storefront3d.js", ROOT).href)
        .then(function (mod) { return mod.default(host); })
        .then(function (res) {
          if (!res || !res.ok) throw new Error((res && res.reason) || "unavailable");
          var photo = $(".scene-photo", host);
          host.insertBefore(res.canvas, host.firstChild);
          if (photo) photo.hidden = true;
          host.classList.add("is-3d");
          var hint = $("[data-scene-hint]", host.parentNode) || $("[data-scene-hint]");
          if (hint) hint.innerHTML = icon("cursor") + "<span>Drag the building to look around</span>";
          paintIcons(hint || host);
        })
        .catch(function () { /* the photograph is already on screen */ });
    }, { rootMargin: "300px" });
    watch.observe(host);
  })();

  /* ----------------------------------------------------- storefront tilt */
  (function tilt() {
    $$("[data-tilt]").forEach(function (scene) {
      var card = $(".scene-card", scene);
      if (!card || REDUCED) return;
      var raf = null, target = { x: 0, y: 0 };
      function apply() {
        raf = null;
        card.style.transform = "rotateX(" + target.y.toFixed(2) + "deg) rotateY(" + target.x.toFixed(2) + "deg)";
      }
      scene.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        var r = scene.getBoundingClientRect();
        target.x = ((e.clientX - r.left) / r.width - .5) * 13;
        target.y = -((e.clientY - r.top) / r.height - .5) * 9;
        if (!raf) raf = requestAnimationFrame(apply);
      });
      scene.addEventListener("pointerleave", function () {
        target.x = 0; target.y = 0;
        if (!raf) raf = requestAnimationFrame(apply);
      });
      // On touch, let the scroll position do the tilting instead.
      if (window.matchMedia("(hover: none)").matches && "IntersectionObserver" in window) {
        var onScroll = function () {
          var r = scene.getBoundingClientRect();
          var p = 1 - (r.top + r.height / 2) / window.innerHeight;  // -1 .. 1
          target.x = p * 7; target.y = -p * 4;
          if (!raf) raf = requestAnimationFrame(apply);
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
      }
    });
  })();

  /* -------------------------------------------------------------- chrome */
  // sticky mobile action bar
  var bar = el("nav", "actionbar");
  bar.setAttribute("aria-label", "Quick actions");
  bar.innerHTML =
    '<a data-call href="' + ORDER_CONFIG.phone + '">' + icon("phone") + "<span>Call</span></a>" +
    '<a class="is-order order-link" href="' + ORDER_CONFIG.direct + '" target="_blank" rel="noopener">' + icon("bag") + "<span>Order</span></a>" +
    '<a data-maps href="' + ORDER_CONFIG.maps + '" target="_blank" rel="noopener">' + icon("pin") + "<span>Directions</span></a>";
  document.body.appendChild(bar);
  paintIcons(bar);

  // nav
  var burger = $(".burger"), nav = $("#nav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  var head = $(".site-head");
  if (head) {
    var stuck = false;
    window.addEventListener("scroll", function () {
      var s = window.scrollY > 8;
      if (s !== stuck) { stuck = s; head.classList.toggle("is-stuck", s); }
    }, { passive: true });
  }

  // scroll reveal
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0, rootMargin: "0px 0px -12% 0px" });
    $$(".reveal, .reveal-stagger").forEach(function (n) { io.observe(n); });
  } else {
    $$(".reveal, .reveal-stagger").forEach(function (n) { n.classList.add("is-in"); });
  }

  // the 0%-commission figures, computed rather than typed in, so the demo
  // stays honest if the rates are edited above
  (function savings() {
    var host = $("[data-savings]");
    if (!host) return;
    var f = ORDER_CONFIG.fees, o = f.sampleOrder;
    var market = o * f.marketplacePct / 100;
    host.innerHTML =
      "<h3>Where a " + money(o) + " order ends up</h3>" +
      '<div class="savings-row is-good"><span>Ordered on orderspicyindia.com</span><b>' + money(o) + " yours</b></div>" +
      '<div class="savings-row"><span>' + esc(ORDER_CONFIG.directName) +
        " charges a flat rate, not a cut</span><b>no commission</b></div>" +
      '<div class="savings-row is-bad"><span>Ordered through a delivery app</span><b>&minus;' + money(market) + "</b></div>" +
      '<div class="savings-row"><span>Their commission on every ticket</span><b>' + f.marketplacePct + "%</b></div>" +
      '<p class="savings-total">' + money(market) + " a ticket, and the guest stays yours</p>" +
      '<p class="savings-note">Spicy India already takes orders on its own ' + esc(ORDER_CONFIG.directName) +
      " site. The apps charge roughly 20–30% of every order they carry and keep the customer. " +
      "What this website does is send people to the direct one first.</p>";
  })();

  /* ------------------------------------------------------- photo credits
     The freely-licensed photographs are CC BY / CC BY-SA, which require the
     photographer and licence to be named. This builds that list straight from
     data/photos.json so it can never drift from what is actually on the page. */
  function paintCredits() {
    var host = $("[data-photo-credits]");
    if (!host) return;
    var items = PHOTOS.items || {};
    var own = [], lic = [];
    Object.keys(items).forEach(function (name) {
      var p = items[name];
      if (p.license) lic.push({ name: name, p: p });
      else own.push({ name: name, p: p });
    });
    (PHOTOS.storefront || []).forEach(function (p) {
      (p.license ? lic : own).push({ name: "Storefront", p: p });
    });
    if (!own.length && !lic.length) return;
    host.hidden = false;
    var html = "";
    if (own.length) {
      html += '<p class="credits-note">Photographs taken at Spicy India, from the restaurant&rsquo;s ' +
        "Google and Yelp listings: " +
        own.map(function (o) { return esc(o.name) + " (" + esc(o.p.credit || "customer photo") + ")"; }).join(" · ") +
        ".</p>";
    }
    if (lic.length) {
      html += '<p class="credits-note">Where we do not yet have our own photograph of a dish, we show a ' +
        "freely licensed photograph of that same dish: " +
        lic.map(function (o) {
          var c = esc(o.p.credit || "");
          return o.p.license_url
            ? esc(o.name) + ' — <a href="' + esc(o.p.source) + '" target="_blank" rel="noopener">' + c + "</a>"
            : esc(o.name) + " — " + c;
        }).join(" · ") + ".</p>";
    }
    host.insertAdjacentHTML("beforeend", html);
  }

  /* ----------------------------------------------------------------- boot */
  getJSON("data/photos.json")
    .then(function (p) { PHOTOS = p || { items: {} }; })
    .catch(function () { /* no manifest yet — dishes fall back to the drawn mark */ })
    .then(function () { return getJSON("data/site.json").then(applySite); })
    .catch(function () { /* keep whatever is in the HTML */ })
    .then(function () {
      if (PAGE !== "menu") return;
      paintCredits();
      return getJSON("data/menu.json").then(renderMenu).catch(function () {});
    });
})();

// Store lights by real open hours (America/Chicago)
(function(){var cards=document.querySelectorAll("[data-store-replica]");if(!cards.length)return;
function check(){var now=new Date(new Date().toLocaleString("en-US",{timeZone:"America/Chicago"}));
var d=now.getDay(),mins=now.getHours()*60+now.getMinutes();
var open=d!==2&&((mins>=660&&mins<900)||(mins>=1020&&mins<1320));
cards.forEach(function(c){c.classList.toggle("is-open",open);c.classList.toggle("is-closed",!open);
var n=c.querySelector("[data-neon]");if(n)n.textContent=open?"OPEN":"CLOSED";
var s=c.querySelector("[data-store-status]");if(s)s.textContent=open?"● Open now — lights on":"● Closed — opens "+(d===2?"Wednesday 11 AM":(mins<660?"today 11 AM":mins<1020?"today 5 PM":"tomorrow 11 AM"));});}
check();setInterval(check,60000);})();
