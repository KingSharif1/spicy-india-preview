# Updating the Spicy India site

Day-to-day edits are two files. Neither needs any HTML.

| To change | Edit this file |
|---|---|
| A price | `data/menu.json` |
| A dish — name, description, add or remove | `data/menu.json` |
| Hours | `data/site.json` |
| Phone, address, or the ordering link | `data/site.json` |
| A dish photograph | `data/photos.json` + the image in `assets/dishes/` |

The pages read these files in the browser, so a saved edit shows up on reload.
Use plain quotes `"` and keep the commas between entries. If a file has a typo
the page falls back to what is built into the HTML.

## Price
Find the dish in `data/menu.json` and change its `"price"`. Keep the quotes and
the `$`: `"price": "$4.99"` becomes `"price": "$5.49"`.

## Dish
- **Rename** — change `"name"`.
- **Description** — change `"desc"`. Leave `""` for none.
- **Add** — copy a whole `{ "name": …, "desc": …, "price": … }` block, paste it
  into the right category and fix the commas.
- **Remove** — delete that block.
- **New category** — add a block with its own `"cat"` and `"items"` list. It
  appears on the menu page and in the section nav automatically.

## Hours
Change the time text in `"businessHours"` in `data/site.json`. To close a day,
use `{ "days": "Tuesday", "closed": true }`. Keep `"heroHours"` and
`"closedNote"` in step — they are the short lines used elsewhere.

Business hours and carryout hours are the same times, so the site shows **one**
hours card. The only difference, that carryout stops a little before close, is
a note under the table.

The "Open now" badge works the clock out from `businessHours` in Central time,
so it needs no separate editing.

## Dish photographs
`data/photos.json` maps a dish name — spelled exactly as in `data/menu.json` —
to an image:

```json
"Butter Chicken": {
  "file": "assets/dishes/butter-chicken.jpg",
  "w": 1344, "h": 1011,
  "source": "https://…",
  "credit": "Who took it",
  "verified": "own-photo"
}
```

- `verified: "own-photo"` — a photograph of Spicy India's own plate.
- `verified: "representative"` — a correctly licensed photograph of that same
  dish from elsewhere. These carry a `license` and show their credit on the
  menu page, which the licence requires.
- A dish with **no** entry shows no photograph at all — the detail panel draws a
  mark instead and says a photo is still being taken. That is deliberate: a
  wrong photo is worse than none, and no image is ever reused across dishes.
  `"unverified"` lists every dish still waiting for one.

To add a photo: put the file in `assets/dishes/`, at 1200px or more on its long
edge, and add its entry.

## Ordering
`ORDER_CONFIG` at the top of `assets/site.js` holds every ordering link. Change
one there and all the Order buttons, the cart checkout and the mobile bar
follow.

- `direct` — **orderspicyindia.com**, the restaurant's own Menufy-powered
  ordering site. Menufy charges a flat rate rather than a cut of each ticket, so
  an order placed there keeps its value in the restaurant and the guest stays on
  the restaurant's own list. This is what every Order button points at.
- `doordash` / `ubereats` — the marketplace listings, kept as a secondary
  mention. They take roughly 20–30% of each order they carry.

The job of this site is to send more orders into the direct one instead of into
the apps.

**Later, if ever wanted:** an in-page checkout that posts to DoorDash Drive or
Uber Direct for dispatch-only delivery. That needs a server to hold the API
credentials and a webhook for driver status, so it is a follow-up, not part of
this preview. The cart already keeps plain line items, so it can post to that —
or to Menufy — without being rewritten.

## The pages themselves
`index.html`, `menu/index.html` and `visit/index.html` are generated from
`tools/build_pages.py`, which exists only so the header, footer and `<head>`
stay identical across the three. After editing anything in `tools/`:

```
python3 tools/build_pages.py
```

Editing the generated HTML by hand works fine too — just know the next run of
the script will overwrite it. Prices, dishes and hours never need it.

`tools/mklogo.py` redraws `assets/logo.svg` and `assets/logo-mark.svg` with the
wordmark as real vector outlines, so the logo stays sharp at any size instead of
depending on a font being installed. `tools/mkfoot.py` redraws the animated
footer artwork.

## The 3D storefront
`assets/storefront3d.js` builds a small isometric model of the building — orange
brick, tan awning, the sign, the window posters, Reddy on the door, the
drive-thru sign and the parking bays. It loads only when the Visit section
scrolls into view and only replaces the photograph once it has actually drawn a
frame. Where it cannot run well — no WebGL, software rendering on a phone, a
metered connection, or "reduce motion" switched on — the real photograph stays.
