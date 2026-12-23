"""Build assets/logo.svg: the Spicy India badge with the wordmark as real outlines.

Matches the printed menu / signage mark: orange stadium badge with a raised centre
arch and red keyline, white outline letterforms joined by a shirorekha bar, a diya
burning in the middle, ADD SPICE TO LIFE in red underneath.
"""
import sys

sys.path.insert(0, "/tmp")
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from mkpaths import build

WORD_SIZE = 126.0
WORD_TRACK = 1.0
TAG_SIZE = 46.0
TAG_TRACK = 4.0


def ink_bounds(path, text, size, tracking):
    """Ink box of the laid-out string, in the same coordinates mkpaths.build emits."""
    font = TTFont(path)
    upm = font["head"].unitsPerEm
    scale = size / upm
    cmap, gs, hmtx = font.getBestCmap(), font.getGlyphSet(), font["hmtx"]
    bp = BoundsPen(gs)
    x = 0.0
    for ch in text:
        gname = cmap.get(ord(ch))
        if gname is None:
            continue
        gs[gname].draw(TransformPen(bp, (scale, 0, 0, -scale, x, 0)))
        x += hmtx[gname][0] * scale + tracking
    return bp.bounds


spicy_d, spicy_w = build("/tmp/yatra.ttf", "spicy", WORD_SIZE, WORD_TRACK)
india_d, india_w = build("/tmp/yatra.ttf", "india", WORD_SIZE, WORD_TRACK)
tag_d, tag_w = build("/tmp/archivo.ttf", "ADD SPICE TO LIFE", TAG_SIZE, TAG_TRACK,
                     {"wght": 800.0, "wdth": 100.0})
spicy_b = ink_bounds("/tmp/yatra.ttf", "spicy", WORD_SIZE, WORD_TRACK)
india_b = ink_bounds("/tmp/yatra.ttf", "india", WORD_SIZE, WORD_TRACK)

BASE_Y = 244.0
DIYA_CX = 450.0
GAP = 70.0  # half-width of the clear space the diya bowl needs

spicy_x = DIYA_CX - GAP - spicy_w
india_x = DIYA_CX + GAP
TAG_Y = 362.0
tag_x = DIYA_CX - tag_w / 2

# Shirorekha: sits on the tallest letter tops and bridges each word.
bar_h = 13.0
spicy_top = BASE_Y + spicy_b[1]
india_top = BASE_Y + india_b[1]
bar_y = min(spicy_top, india_top) - bar_h + 5.0

bars = (
    f'<rect x="{spicy_x - 9:.1f}" y="{bar_y:.1f}" width="{spicy_w + 14:.1f}" height="{bar_h}" rx="3"/>'
    f'<rect x="{india_x - 5:.1f}" y="{bar_y:.1f}" width="{india_w + 14:.1f}" height="{bar_h}" rx="3"/>'
)

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 400" role="img" aria-labelledby="si-logo-t si-logo-d">
<title id="si-logo-t">Spicy India</title>
<desc id="si-logo-d">Spicy India — Add Spice to Life</desc>
<defs>
<linearGradient id="si-pill" x1="0" y1="56" x2="0" y2="300" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#F89A2B"/><stop offset=".52" stop-color="#F4801C"/><stop offset="1" stop-color="#EC6E13"/>
</linearGradient>
<radialGradient id="si-flame" cx=".5" cy=".82" r=".8">
<stop offset="0" stop-color="#FFFAE4"/><stop offset=".3" stop-color="#FFD23E"/>
<stop offset=".68" stop-color="#F7941E"/><stop offset="1" stop-color="#E05205"/>
</radialGradient>
<radialGradient id="si-glow" cx=".5" cy=".54" r=".5">
<stop offset="0" stop-color="#FFE9A8" stop-opacity=".72"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/>
</radialGradient>
<linearGradient id="si-bowl" x1="0" y1="212" x2="0" y2="282" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#A4430F"/><stop offset=".48" stop-color="#70250A"/><stop offset="1" stop-color="#3E1104"/>
</linearGradient>
</defs>

<path d="M86 132 H298 C332 132 334 52 450 52 C566 52 568 132 602 132 H814 A82 82 0 0 1 814 296 H86 A82 82 0 0 1 86 132 Z"
 fill="url(#si-pill)" stroke="#B5192C" stroke-width="9" stroke-linejoin="round"/>

<g fill="url(#si-pill)" stroke="#fff" stroke-width="5.4" stroke-linejoin="round">
{bars}
<path transform="translate({spicy_x:.2f} {BASE_Y})" d="{spicy_d}"/>
<path transform="translate({india_x:.2f} {BASE_Y})" d="{india_d}"/>
</g>

<g class="si-diya">
<ellipse cx="450" cy="150" rx="78" ry="104" fill="url(#si-glow)"/>
<g class="si-flame">
<path d="M450 44 C482 96 496 136 487 174 C478 211 422 211 413 174 C404 136 418 96 450 44Z" fill="url(#si-flame)" stroke="#FFF4C8" stroke-width="2.8"/>
<path d="M450 104 C466 132 471 155 464 177 C457 197 443 197 436 177 C429 155 434 132 450 104Z" fill="#FFF8D6" opacity=".9"/>
</g>
<path d="M378 216 Q450 248 522 216 Q514 276 450 281 Q386 276 378 216Z" fill="url(#si-bowl)" stroke="#2E0D02" stroke-width="2.4"/>
<ellipse cx="450" cy="216" rx="73" ry="14.5" fill="#7A2D12" stroke="#F4C542" stroke-width="2.4"/>
<g fill="#FFD23E"><circle cx="394" cy="227" r="3.4"/><circle cx="413" cy="234" r="3.4"/><circle cx="432" cy="238" r="3.4"/><circle cx="450" cy="239" r="3.4"/><circle cx="468" cy="238" r="3.4"/><circle cx="487" cy="234" r="3.4"/><circle cx="506" cy="227" r="3.4"/></g>
</g>

<path transform="translate({tag_x:.2f} {TAG_Y})" d="{tag_d}" fill="#C21B2E"/>
</svg>
'''

open("/workspace/assets/logo.svg", "w").write(svg)

# Badge only, no tagline — used wherever the lockup is rendered small (site
# header, favicon) so the tagline never degrades into an unreadable smudge.
mark = (svg
        .replace('viewBox="0 0 900 400"', 'viewBox="40 36 820 276"')
        .replace(f'<path transform="translate({tag_x:.2f} {TAG_Y})" d="{tag_d}" fill="#C21B2E"/>\n', ""))
open("/workspace/assets/logo-mark.svg", "w").write(mark)
print("spicy", round(spicy_w, 1), "india", round(india_w, 1), "tag", round(tag_w, 1),
      "bar_y", round(bar_y, 1), "tops", round(spicy_top, 1), round(india_top, 1))
