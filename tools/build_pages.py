#!/usr/bin/env python3
"""Assemble the three pages from one set of shared parts.

The site itself is plain static HTML — this script only exists so the header,
footer and <head> stay identical across index.html, menu/index.html and
visit/index.html. Day-to-day edits (prices, dishes, hours) go in data/menu.json
and data/site.json and need nothing from here.

    python3 tools/build_pages.py
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent

NAME = "Spicy India"
ADDRESS = "243 W Stamford St"
CITY = "Abilene, TX 79601"
PHONE = "(325) 215-4770"
TEL = "+13252154770"
MAPS = ("https://www.google.com/maps/search/?api=1&amp;query="
        "Spicy+India+243+W+Stamford+St+Abilene+TX+79601")
ORDER = "https://www.orderspicyindia.com/"
HOURS_LINE = "Mon, Wed–Sun · 11 AM–3 PM &amp; 5–10 PM"

FONTS = ("https://fonts.googleapis.com/css2?"
         "family=Rozha+One&family=Archivo:wght@400;500;600;700;800&"
         "family=Yatra+One&family=Caveat:wght@600;700&display=swap")

WAVES = (ROOT / "tools" / "parts" / "foot-waves.svg").read_text().strip()
WREATH = (ROOT / "tools" / "parts" / "foot-wreath.svg").read_text().strip()
DIYA = (ROOT / "tools" / "parts" / "foot-diya.svg").read_text().strip()


def head(title, desc, depth, page_extra=""):
    up = "../" * depth
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#16351E">
<link rel="icon" href="{up}assets/logo.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="{FONTS}">
<link rel="stylesheet" href="{FONTS}">
<link rel="stylesheet" href="{up}assets/style.css">
{page_extra}</head>"""


def header(active, depth):
    up = "../" * depth

    def link(label, href, key):
        cur = ' aria-current="page"' if key == active else ""
        return f'<a href="{up}{href}"{cur}>{label}</a>'

    return f"""<a class="skip" href="#main">Skip to content</a>
<header class="site-head">
  <div class="wrap head-in">
    <a class="brand" href="{up}" aria-label="{NAME} — home">
      <img src="{up}assets/logo-mark.svg" alt="{NAME}" width="820" height="276">
    </a>
    <button class="burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="Menu">
      <span></span><span></span><span></span>
    </button>
    <nav class="nav" id="nav" aria-label="Main">
      {link('Home', '', 'home')}
      {link('Menu', 'menu/', 'menu')}
      {link('Visit', 'visit/', 'visit')}
      <a class="nav-call" data-call href="tel:{TEL}">Call <span class="nav-tel" data-phone>{PHONE}</span></a>
      <a class="btn btn--sm order-link" href="{ORDER}" target="_blank" rel="noopener">Order online</a>
    </nav>
  </div>
</header>"""


def footer(depth):
    """The printed menu's back cover, as a footer.

    Built on the patterns that make a footer worth scrolling to: one big call
    to action sitting above it, layered waves, a marquee rule, and the brand
    set oversized across the full width with only a handful of links.
    """
    up = "../" * depth
    return f"""<section class="foot-cta" aria-labelledby="footcta-h">
  <div class="wrap foot-cta-in">
    <p class="eyebrow center">Open {HOURS_LINE.split('·')[0].strip()}</p>
    <h2 id="footcta-h" class="foot-cta-h">Hungry?</h2>
    <div class="foot-cta-actions">
      <a class="btn btn--orange order-link" href="{ORDER}" target="_blank" rel="noopener">Order online</a>
      <a class="btn btn--ghost" data-call href="tel:{TEL}">Call {PHONE}</a>
    </div>
  </div>
</section>
<footer class="foot">
{WAVES}
  <div class="wrap foot-in">
    <div class="foot-lockup">
      {DIYA}
      <div class="wreath">
{WREATH}
        <p class="wreath-script">thank<br>you!</p>
      </div>
      {DIYA}
    </div>

    <div class="foot-info">
      <p><a data-maps href="{MAPS}" target="_blank" rel="noopener"><span data-address-full>{ADDRESS}, {CITY}</span></a></p>
      <p><a class="foot-tel" data-phone href="tel:{TEL}">{PHONE}</a></p>
      <p class="foot-hours">{HOURS_LINE} · <span data-closed-note>Closed Tuesdays</span></p>
    </div>

    <nav class="foot-links" aria-label="Footer">
      <a href="{up}">Home</a>
      <a href="{up}menu/">Menu</a>
      <a href="{up}visit/">Visit</a>
      <a class="is-order order-link" href="{ORDER}" target="_blank" rel="noopener">Order online</a>
    </nav>
  </div>

  <div class="foot-wordmark" aria-hidden="true">
    <span class="foot-wordmark-text">Spicy India</span>
    <span class="foot-wordmark-tag">Add spice to life</span>
  </div>

  <div class="wrap foot-base">
    <span>{NAME} · {ADDRESS}, {CITY}</span>
    <span>Preview site</span>
  </div>
</footer>
<script src="{up}assets/site.js"></script>
</body>
</html>"""


SCHEMA = f"""<script type="application/ld+json">
{{
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "name": "{NAME}",
  "servesCuisine": ["Indian", "South Indian", "Indo-Chinese"],
  "telephone": "{TEL}",
  "address": {{
    "@type": "PostalAddress",
    "streetAddress": "{ADDRESS}",
    "addressLocality": "Abilene",
    "addressRegion": "TX",
    "postalCode": "79601",
    "addressCountry": "US"
  }},
  "openingHoursSpecification": [
    {{"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday","Wednesday","Thursday","Friday","Saturday","Sunday"], "opens": "11:00", "closes": "15:00"}},
    {{"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday","Wednesday","Thursday","Friday","Saturday","Sunday"], "opens": "17:00", "closes": "22:00"}}
  ],
  "acceptsReservations": "False",
  "hasMenu": "menu/",
  "potentialAction": {{
    "@type": "OrderAction",
    "target": {{"@type": "EntryPoint", "urlTemplate": "{ORDER}", "actionPlatform": ["http://schema.org/DesktopWebPlatform","http://schema.org/MobileWebPlatform"]}}
  }}
}}
</script>
"""


def write(path, body):
    out = ROOT / path
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(body.rstrip() + "\n")
    print("wrote", path, f"{len(body) / 1024:.1f} kB")


# ============================================================================
# Shared blocks
# ============================================================================

STRIP_WORDS = [
    "Butter Chicken", "Dum Biryani", "Garlic Naan", "Palak Paneer",
    "Chicken Korma", "Tikka Masala", "Mango Lassi", "Gulab Jamun",
    "Goat Curry", "Gobi Manchurian", "Chilli Paneer", "Rogan Josh",
]


def strip_band():
    dot = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" '
           'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
           '<circle cx="12" cy="12" r="3"/>'
           '<path d="M12 2.4c1.6 1.9 1.6 4.3 0 6.2-1.6-1.9-1.6-4.3 0-6.2ZM12 21.6c-1.6-1.9-1.6-4.3 0-6.2 '
           '1.6 1.9 1.6 4.3 0 6.2ZM2.4 12c1.9-1.6 4.3-1.6 6.2 0-1.9 1.6-4.3 1.6-6.2 0ZM21.6 12c-1.9 1.6-4.3 '
           '1.6-6.2 0 1.9-1.6 4.3-1.6 6.2 0Z"/></svg>')
    run = "".join(f"<span>{w}</span>{dot}" for w in STRIP_WORDS)
    return ('<div class="strip" aria-hidden="true"><div class="strip-track">'
            + run + run + "</div></div>")


def hours_block(green=False):
    """One hours card. Business hours and carryout hours are the same times."""
    return f"""<div class="panel">
        <h3><i data-icon="clock"></i>Hours</h3>
        <div data-hours>
          <table class="hours"><tbody>
            <tr><td>Monday</td><td>11:00 AM – 3:00 PM<br>5:00 PM – 10:00 PM</td></tr>
            <tr class="is-closed"><td>Tuesday</td><td>Closed</td></tr>
            <tr><td>Wednesday – Sunday</td><td>11:00 AM – 3:00 PM<br>5:00 PM – 10:00 PM</td></tr>
          </tbody></table>
        </div>
        <p class="hours-note">Carryout runs the same hours — the kitchen takes its last
        carryout order at 2:30 PM and 9:30 PM.</p>
      </div>"""


def find_block():
    return f"""<div class="panel">
        <h3><i data-icon="pin"></i>Find us</h3>
        <p><span data-address>{ADDRESS}</span><br><span data-city>{CITY}</span></p>
        <p><a class="big-tel" data-phone href="tel:{TEL}">{PHONE}</a></p>
        <p><a class="textlink" data-maps href="{MAPS}" target="_blank" rel="noopener">Get directions <i data-icon="arrowR"></i></a></p>
      </div>"""


def order_band():
    return f"""<div class="order-band reveal">
      <div class="order-grid">
        <div>
          <p class="eyebrow">Order direct</p>
          <h2>Order straight from the kitchen</h2>
          <p class="lede">Build your order here, then check out on orderspicyindia.com —
          Spicy India&rsquo;s own ordering site. No delivery app in the middle taking a cut
          of every plate.</p>
          <div class="order-actions">
            <a class="btn btn--orange order-link" href="{ORDER}" target="_blank" rel="noopener">Order online</a>
            <a class="btn btn--ghost" data-call href="tel:{TEL}">Call {PHONE}</a>
          </div>
          <p class="order-alt">Prefer an app? We are also on
            <a href="https://www.doordash.com/store/spicy-india-27898248/" target="_blank" rel="noopener">DoorDash</a> and
            <a href="https://www.ubereats.com/store/spicy-india/Wmg-VqeCQZupFC08K5V_Sw" target="_blank" rel="noopener">Uber&nbsp;Eats</a>.</p>
        </div>
        <div class="savings" data-savings></div>
      </div>
    </div>"""


# ============================================================================
# Landing page
# ============================================================================

DISHES = [
    # name, price, blurb, flag, image, veg, spicy
    ("Butter Chicken", "$14.99", "Boneless tandoori chicken folded into a creamy butter sauce.",
     "Most ordered", "butter-chicken.jpg", 0, 0),
    ("Garlic Naan", "$2.99", "Baked against the tandoor wall and brushed with garlic. Order two.",
     "Goes with everything", "garlic-naan.jpg", 1, 0),
    ("Spicy India Chicken Dum Biryani", "$14.99", "Basmati and chicken sealed in the pot and slow-cooked, so every grain takes the spice.",
     "Signature", "spicy-india-chicken-dum-biryani.jpg", 0, 0),
    ("Chicken Korma", "$14.99", "A mild, rich sauce thickened with nuts and cream — the one to order if heat is not your thing.",
     "Mild", "chicken-korma.jpg", 0, 0),
    ("Paneer Butter Masala", "$14.99", "Fried cottage cheese cooked in butter sauce.",
     "Vegetarian", "paneer-butter-masala.jpg", 1, 0),
    ("Samosa", "$4.99", "Crisp pastry, spiced potato and peas.",
     "Vegetarian", "samosa.jpg", 1, 0),
    ("Mango Lassi", "$3.99", "Sweet mango blended through yogurt — the cure for anything too hot.",
     "Vegetarian", "mango-lassi.jpg", 1, 0),
]


def dish_cards():
    out = []
    for name, price, blurb, flag, img, veg, spicy in DISHES:
        flag_cls = " dish-flag--veg" if veg else ""
        out.append(f"""<li class="dish" data-item="{name}" data-price="{price}"
            data-desc="{blurb}" data-cat="Signature dishes" data-veg="{veg}" data-spicy="{spicy}">
          <div class="dish-media">
            <img src="assets/dishes/{img}" alt="{name} at Spicy India" width="1200" height="960" loading="lazy" decoding="async">
            <span class="dish-flag{flag_cls}">{flag}</span>
          </div>
          <div class="dish-body">
            <h3>{name}</h3>
            <p>{blurb}</p>
            <div class="dish-row">
              <span class="dish-price">{price}</span>
              <button class="add-btn" type="button" data-add="{name}" data-price="{price}">Add</button>
            </div>
          </div>
        </li>""")
    return "\n".join(out)


def build_index():
    body = f"""{head(
        f"{NAME} · Indian Restaurant in Abilene, TX — Add Spice to Life",
        "Spicy India, Abilene&#39;s Indian kitchen at 243 W Stamford St. Butter chicken, dum biryani, "
        "fresh naan and a full vegetarian menu. See the menu with prices, hours and directions, or order online.",
        0, SCHEMA)}
<body data-page="home">
{header('home', 0)}
<main id="main">

  <section class="hero">
    <div class="hero-media">
      <img src="assets/dishes/butter-chicken.jpg" alt="Butter chicken with fresh naan at Spicy India"
           width="1344" height="1011" fetchpriority="high" decoding="async">
    </div>
    <div class="wrap">
      <div class="hero-in">
        <img class="hero-logo" src="assets/logo.svg" alt="{NAME}" width="900" height="400">
        <p class="status" data-status><i></i><span data-status-text>{HOURS_LINE}</span></p>
        <p class="hero-tag">Add spice to life</p>
        <h1>Spicy<span class="l2">India</span></h1>
        <p class="hero-lede">Southern Indian cooking in Abilene. Herbs and spices ground in our own
        kitchen, every dish made from scratch the day you eat it.</p>
        <div class="hero-actions">
          <a class="btn btn--orange order-link" href="{ORDER}" target="_blank" rel="noopener">Order online</a>
          <a class="btn btn--ghost" href="menu/">View the menu</a>
        </div>
        <div class="hero-foot">
          <a data-maps href="{MAPS}" target="_blank" rel="noopener">{ADDRESS}, {CITY}</a>
          <a data-phone data-call href="tel:{TEL}">{PHONE}</a>
          <span data-closed-note>Closed Tuesdays</span>
        </div>
      </div>
    </div>
  </section>

{strip_band()}

  <section class="sec" aria-labelledby="sig-h">
    <div class="wrap">
      <div class="sec-head reveal">
        <div class="sec-head-copy">
          <p class="eyebrow">Ordered again and again</p>
          <h2 id="sig-h">Signature dishes</h2>
        </div>
        <div class="slider-nav">
          <button class="slider-btn" type="button" data-slide-prev aria-label="Previous dishes"><i data-icon="arrowL"></i></button>
          <button class="slider-btn" type="button" data-slide-next aria-label="More dishes"><i data-icon="arrowR"></i></button>
        </div>
      </div>
      <div class="slider reveal" data-slider>
        <div class="slider-viewport">
          <ul class="slider-track">
{dish_cards()}
          </ul>
        </div>
        <div class="slider-dots" aria-hidden="true"></div>
      </div>
      <p style="margin-top:18px"><a class="textlink" href="menu/">All 101 dishes, every price <i data-icon="arrowR"></i></a></p>
    </div>
  </section>

  <section class="sec sec--green" aria-labelledby="story-h">
    <div class="wrap">
      <div class="story reveal">
        <figure class="story-fig">
          <img src="assets/owner-reddy.jpg" alt="Reddy, the owner of Spicy India" width="355" height="348" loading="lazy" decoding="async">
          <figcaption>Reddy welcomes you</figcaption>
        </figure>
        <div class="story-copy">
          <p class="eyebrow">Our kitchen</p>
          <h2 id="story-h">Cooked the way we cook at home</h2>
          <div class="story-body">
            <p>Indian cooking is a combination of subtle tastes. Fragrant spices, pungent and warm spices,
            from the four corners of the country, blended in careful proportion.</p>
            <p>Our presentations — as we prefer to call our dishes — are rooted in the soil of southern
            India, and we prepare them here exactly as we do in our own homes. Every dish starts with
            herbs and spices we grind ourselves, to suit your taste. If you want something a particular
            way, ask. If we have the ingredients, we will make it for you.</p>
            <p class="story-pull">Everything is natural and freshly prepared daily on the premises —
            no additives, no preservatives.</p>
          </div>
          <div class="story-actions">
            <a class="btn btn--light" href="menu/">See the menu</a>
            <a class="btn btn--ghost" href="visit/">Hours &amp; directions</a>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="sec sec--tight sec--paper2" aria-labelledby="why-h">
    <div class="wrap">
      <h2 id="why-h" class="sr-only">Why Spicy India</h2>
      <ul class="values reveal-stagger">
        <li class="value"><i data-icon="mortar"></i><h3>Ground in-house</h3>
          <p>Whole spices, roasted and ground in our kitchen. Nothing out of a jar.</p></li>
        <li class="value"><i data-icon="diya"></i><h3>Southern roots</h3>
          <p>Andhra and south Indian dishes you will not find elsewhere in Abilene.</p></li>
        <li class="value"><i data-icon="leaf"></i><h3>Half the menu is meat-free</h3>
          <p>Paneer, dal, okra, gobi, chaat — vegetarian cooking treated as the main event.</p></li>
        <li class="value"><i data-icon="naan"></i><h3>Baked to order</h3>
          <p>Naan goes on the tandoor wall when your order comes in, not before.</p></li>
      </ul>
    </div>
  </section>

  <section class="sec" aria-labelledby="rev-h">
    <div class="wrap">
      <div class="sec-head reveal">
        <div class="sec-head-copy">
          <p class="eyebrow">What Abilene says</p>
          <h2 id="rev-h">Four-plus stars, eleven hundred times over</h2>
        </div>
      </div>
      <div class="quotes reveal-stagger">
        <div class="quote">
          <div class="quote-stars" aria-hidden="true"><i data-icon="star"></i><i data-icon="star"></i><i data-icon="star"></i><i data-icon="star"></i></div>
          <p class="quote-score">4.2</p>
          <p>Across roughly 1,155 Google reviews — people keep coming back for the butter chicken
          and the garlic naan.</p>
          <cite>Google</cite>
        </div>
        <div class="quote">
          <div class="quote-stars" aria-hidden="true"><i data-icon="star"></i><i data-icon="star"></i><i data-icon="star"></i><i data-icon="star"></i></div>
          <p class="quote-score">4.5</p>
          <p>On Yelp, where the dishes named most often are the tikka masala, the korma and the biryani.</p>
          <cite>Yelp</cite>
        </div>
        <div class="quote">
          <div class="quote-stars" aria-hidden="true"><i data-icon="star"></i><i data-icon="star"></i><i data-icon="star"></i><i data-icon="star"></i><i data-icon="star"></i></div>
          <p class="quote-score">Only</p>
          <p>The only Indian restaurant in Abilene — and the reason people drive in from out of town.</p>
          <cite>Abilene, Texas</cite>
        </div>
      </div>
    </div>
  </section>

  <section class="sec sec--green" aria-labelledby="cater-h">
    <div class="wrap">
      <div class="sec-head reveal">
        <div class="sec-head-copy">
          <p class="eyebrow">Catering</p>
          <h2 id="cater-h">Feeding a crowd</h2>
          <p class="lede">Tell us the occasion and roughly how many people. We will put the spread
          together and tell you what it costs.</p>
        </div>
      </div>
      <div class="occasions reveal-stagger">
        <a class="occasion" data-call href="tel:{TEL}">
          <img src="assets/banner_mutli_tali.jpg" alt="A thali spread of curries and rice" width="760" height="294" loading="lazy" decoding="async">
          <h3>Office lunch</h3>
          <p>Biryani trays, two curries, naan baskets. Ready for pickup at 11.</p>
        </a>
        <a class="occasion" data-call href="tel:{TEL}">
          <img src="assets/banner_southtali.png" alt="A south Indian thali" width="1400" height="534" loading="lazy" decoding="async">
          <h3>Birthdays &amp; family</h3>
          <p>A vegetarian half and a meat half, so nobody is left out.</p>
        </a>
        <a class="occasion" data-call href="tel:{TEL}">
          <img src="assets/south_Indian_tiffins.jpg" alt="South Indian tiffins" width="956" height="350" loading="lazy" decoding="async">
          <h3>Weekend gatherings</h3>
          <p>Dosa, tiffins and sweets for a morning, or a full dinner spread.</p>
        </a>
      </div>
      <p style="margin-top:28px"><a class="btn btn--orange" data-call href="tel:{TEL}">Call {PHONE}</a></p>
    </div>
  </section>

  <section class="sec" id="visit" aria-labelledby="visit-h">
    <div class="wrap">
      <div class="sec-head reveal">
        <div class="sec-head-copy">
          <p class="eyebrow">Come in</p>
          <h2 id="visit-h">The orange building on Stamford Street</h2>
        </div>
        <a class="textlink" href="visit/">More about visiting <i data-icon="arrowR"></i></a>
      </div>
      <div class="storefront reveal">
        <div class="scene" data-tilt>
          <div class="scene-card" data-store3d>
            <span class="scene-frame" aria-hidden="true"></span>
            <img class="scene-photo" src="assets/storefront.jpg"
                 alt="The Spicy India storefront on W Stamford St in Abilene"
                 width="1700" height="1184" loading="lazy" decoding="async">
            <span class="scene-pin scene-pin--1">Add spice to life</span>
            <span class="scene-pin scene-pin--2">Free parking out front</span>
          </div>
          <p class="scene-hint" data-scene-hint><i data-icon="cursor"></i><span>Drag to look around</span></p>
        </div>
        <div class="visit" style="grid-template-columns:1fr;gap:34px">
{hours_block()}
{find_block()}
        </div>
      </div>
    </div>
  </section>

  <section class="sec sec--tight" id="order">
    <div class="wrap">
{order_band()}
    </div>
  </section>

</main>
{footer(0)}"""
    write("index.html", body)


# ============================================================================
# Menu page
# ============================================================================

def build_menu():
    body = f"""{head(
        f"Menu with prices · {NAME}, Abilene TX",
        "The full Spicy India menu with prices — appetizers, biryani, kebabs, vegetarian and "
        "non-vegetarian curries, Indo-Chinese, south Indian rice, naan, drinks and desserts. "
        "Tap any dish for the photo and what is in it.",
        1)}
<body data-page="menu">
{header('menu', 1)}
<main id="main" class="menu-main">

  <section class="pagehead">
    <div class="wrap pagehead-in">
      <div>
        <p class="eyebrow">243 W Stamford St · Abilene</p>
        <h1>The Menu</h1>
        <p><span data-item-count>101</span> dishes, every price. Tap any one of them for the photograph,
        what goes into it and how hot it runs.</p>
      </div>
      <div class="pagehead-actions">
        <a class="btn btn--orange order-link" href="{ORDER}" target="_blank" rel="noopener">Order online</a>
        <a class="btn btn--ghost" data-call href="tel:{TEL}">Call to order</a>
      </div>
    </div>
  </section>

  <nav class="catnav" aria-label="Menu sections">
    <div class="wrap"><ul id="catnav-list"></ul></div>
  </nav>

  <div class="wrap">
    <div class="menu-tools">
      <input type="search" id="menu-search" placeholder="Search butter chicken, biryani, naan…" aria-label="Search the menu">
      <label class="chip"><input type="checkbox" id="veg-only"><i data-icon="leaf"></i>Vegetarian only</label>
    </div>
    <p class="menu-count" data-menu-count>All 101 dishes, every price.</p>
  </div>

  <div class="wrap">
    <div class="menu-cats" id="menu-list">
      <noscript><p class="menu-count">Turn on JavaScript to see the menu, or
        <a href="../assets/printed/Spicy_India_Menu-4.pdf">download the printed menu (PDF)</a>.</p></noscript>
    </div>
    <p class="menu-empty" id="menu-empty" hidden>Nothing matches that. Try a shorter word — “naan”, “paneer”, “biryani”.</p>
  </div>

  <section class="wrap credits" aria-labelledby="credits-h" hidden data-photo-credits>
    <h2 id="credits-h" class="credits-h">Photographs</h2>
  </section>

  <section class="wrap printed" aria-labelledby="printed-h">
    <p class="eyebrow">From the restaurant</p>
    <h2 id="printed-h" style="font-size:clamp(28px,4vw,46px);text-transform:uppercase">The printed menu</h2>
    <p style="color:#EAF4DC;max-width:62ch;margin-top:12px">Every price on this page is taken from these pages.
      <a class="textlink" style="margin-left:10px" href="../assets/printed/Spicy_India_Menu-4.pdf">Download the PDF <i data-icon="arrowR"></i></a></p>
    <div class="printed-grid">
{"".join(f'      <a href="../assets/printed/printed-page-{i}.jpg" target="_blank" rel="noopener"><img src="../assets/printed/printed-page-{i}.jpg" alt="Printed menu, page {i}" width="800" height="1035" loading="lazy" decoding="async"></a>{chr(10)}' for i in range(1, 9))}    </div>
  </section>

</main>
{footer(1)}"""
    write("menu/index.html", body)


# ============================================================================
# Visit page
# ============================================================================

def build_visit():
    body = f"""{head(
        f"Hours, directions &amp; the story · {NAME}, Abilene TX",
        "Spicy India is at 243 W Stamford St, Abilene TX 79601. Open Monday and Wednesday to Sunday, "
        "11 AM to 3 PM and 5 PM to 10 PM. Closed Tuesdays. Call (325) 215-4770.",
        1)}
<body data-page="visit">
{header('visit', 1)}
<main id="main">

  <section class="pagehead">
    <div class="wrap pagehead-in">
      <div>
        <p class="eyebrow">Abilene, Texas</p>
        <h1>Visit us</h1>
        <p>{ADDRESS}, {CITY}. Open Monday and Wednesday through Sunday, lunch and dinner.
        <span data-closed-note>Closed Tuesdays</span>.</p>
      </div>
      <div class="pagehead-actions">
        <a class="btn btn--orange" data-maps href="{MAPS}" target="_blank" rel="noopener">Get directions</a>
        <a class="btn btn--ghost" data-call href="tel:{TEL}">Call {PHONE}</a>
      </div>
    </div>
  </section>

  <section class="sec sec--tight">
    <div class="wrap">
      <div class="scene reveal" data-tilt>
        <div class="scene-card" data-store3d>
          <span class="scene-frame" aria-hidden="true"></span>
          <img class="scene-photo" src="../assets/storefront.jpg"
               alt="The Spicy India storefront on W Stamford St in Abilene"
               width="1700" height="1184" fetchpriority="high" decoding="async">
          <span class="scene-pin scene-pin--1">Add spice to life</span>
          <span class="scene-pin scene-pin--2">Free parking out front</span>
        </div>
        <p class="scene-hint" data-scene-hint><i data-icon="cursor"></i><span>Look for the orange building</span></p>
      </div>
      <figure class="scene-aside reveal">
        <img src="../assets/storefront-2.jpg" alt="The entrance to Spicy India at 243 W Stamford St"
             width="1800" height="1350" loading="lazy" decoding="async">
        <figcaption>The door at 243 — Reddy&rsquo;s picture is on the glass.</figcaption>
      </figure>
    </div>
  </section>

  <section class="sec sec--tight" aria-labelledby="hours-h">
    <div class="wrap">
      <h2 id="hours-h" class="sr-only">Hours, location and ordering</h2>
      <div class="visit reveal-stagger">
{hours_block()}
{find_block()}
        <div class="panel">
          <h3><i data-icon="bag"></i>Order</h3>
          <p>Order direct and the whole ticket stays with the restaurant. Carryout runs the same hours
          as the dining room.</p>
          <p><a class="btn btn--orange order-link" href="{ORDER}" target="_blank" rel="noopener">Order online</a></p>
          <p><a class="textlink" href="../menu/">See the menu with prices <i data-icon="arrowR"></i></a></p>
        </div>
      </div>
    </div>
  </section>

  <section class="sec sec--green" aria-labelledby="about-h">
    <div class="wrap">
      <div class="story reveal">
        <figure class="story-fig">
          <img src="../assets/owner-reddy.jpg" alt="Reddy, the owner of Spicy India" width="355" height="348" loading="lazy" decoding="async">
          <figcaption>Reddy welcomes you</figcaption>
        </figure>
        <div class="story-copy">
          <p class="eyebrow">About Spicy India</p>
          <h2 id="about-h">From southern India to Stamford Street</h2>
          <div class="story-body">
            <p>Indian cooking is a combination of subtle tastes. Fragrant spices, pungent and warm spices,
            from the four corners of the country, blended in careful proportion to make the dishes we
            put in front of you.</p>
            <p>Our presentations — as we prefer to call our dishes — are rooted in the soil of southern
            India, and we prepare them in this restaurant exactly as we do in our own homes. Each one
            starts with herbs and spices ground fresh, to suit your taste. If you have a special
            request, please ask. If we have the ingredients, we can make it for you.</p>
            <p class="story-pull">All of our food is natural and freshly prepared daily on the premises,
            with no additives or preservatives.</p>
          </div>
          <div class="story-actions">
            <a class="btn btn--light" href="../menu/">See the menu</a>
            <a class="btn btn--ghost" data-call href="tel:{TEL}">Call {PHONE}</a>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="sec sec--tight">
    <div class="wrap">
{order_band()}
    </div>
  </section>

</main>
{footer(1)}"""
    write("visit/index.html", body)


if __name__ == "__main__":
    build_index()
    build_menu()
    build_visit()
