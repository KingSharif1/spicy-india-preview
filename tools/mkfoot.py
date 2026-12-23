import math

# --- back-cover waves, lime circles, leaf sprigs -----------------------------
waves = '''<svg class="foot-waves" viewBox="0 0 1440 620" preserveAspectRatio="none" aria-hidden="true" focusable="false">
<path class="foot-wave" d="M0 196 C248 108 430 292 712 226 C1000 158 1186 276 1440 192 L1440 620 L0 620Z" fill="#79AE4E" opacity=".55"/>
<path class="foot-wave foot-wave--2" d="M0 292 C300 214 522 352 820 290 C1082 236 1246 322 1440 276 L1440 620 L0 620Z" fill="#8CBE5C" opacity=".4"/>
<circle cx="-46" cy="-34" r="188" fill="#B7C94E" opacity=".9"/>
<circle cx="1478" cy="318" r="104" fill="#B7C94E" opacity=".85"/>
<circle cx="-28" cy="452" r="70" fill="#B7C94E" opacity=".8"/>
<circle cx="1372" cy="42" r="44" fill="#B7C94E" opacity=".7"/>
<g class="foot-leaf" transform="translate(1108 62)" fill="none" stroke="#3F6E22" stroke-width="2.6" stroke-linecap="round" opacity=".7">
<path d="M8 46 Q72 8 154 2"/>{sprig}</g>
<g class="foot-leaf" transform="translate(96 432) scale(1.05)" fill="none" stroke="#3F6E22" stroke-width="3.2" stroke-linecap="round" opacity=".62">
<path d="M10 92 C-6 40 36 6 60 22 C78 34 63 59 45 51 C29 44 39 20 63 8"/></g>
</svg>'''
sprig = "".join(
    f'<path d="M{18 + i*16} {40 - i*4} q4 -16 18 -18 q-2 16 -18 18Z"/>' for i in range(7)
)
# a diya burning in each corner, the flame on its own node so the CSS flicker
# does not overwrite the placement transform
diya = (
    '<g class="foot-diya">'
    '<ellipse cx="0" cy="-6" rx="26" ry="34" fill="#FFE9A8" opacity=".3"/>'
    '<g class="foot-flame"><path d="M0 -42 C11 -24 15 -11 11 1 C7 13 -7 13 -11 1 C-15 -11 -11 -24 0 -42Z" '
    'fill="#FFC53D"/><path d="M0 -22 C5 -12 7 -4 5 3 C3 10 -3 10 -5 3 C-7 -4 -5 -12 0 -22Z" fill="#FFF3C4"/></g>'
    '<path d="M-26 2 Q0 14 26 2 Q23 24 0 26 Q-23 24 -26 2Z" fill="#8A3A12"/>'
    '<ellipse cy="2" rx="26" ry="5.4" fill="#A4430F"/>'
    "</g>"
)
waves = waves.format(sprig=sprig)
# The waves SVG is stretched to the footer box with preserveAspectRatio="none",
# so the diyas live in their own square SVG and get placed with CSS instead.
open("/tmp/foot-diya.svg.txt", "w").write(
    '<svg class="foot-diya" viewBox="-34 -50 68 84" aria-hidden="true" focusable="false">'
    + diya + "</svg>"
)

# --- thank-you wreath --------------------------------------------------------
CX, CY, R = 170.0, 150.0, 112.0

# Placement goes on an outer <g transform>; any CSS animation goes on an inner
# <g>. A CSS transform replaces an element's own transform attribute outright,
# so the two must never share a node.
leaves = []
N = 34
for i in range(N):
    a = i * (360.0 / N)
    rad = math.radians(a)
    x, y = CX + R * math.cos(rad), CY + R * math.sin(rad)
    s = 1.0 if i % 2 else 1.25
    leaves.append(
        f'<g transform="translate({x:.1f} {y:.1f}) rotate({a + 100:.1f}) scale({s})"><use href="#wl"/></g>'
    )

blooms = []
for i in range(10):
    a = i * 36.0 + 10
    rad = math.radians(a)
    x, y = CX + (R + 2) * math.cos(rad), CY + (R + 2) * math.sin(rad)
    s = 1.5 if i % 3 == 0 else 1.1
    blooms.append(
        f'<g transform="translate({x:.1f} {y:.1f}) rotate({a + 90:.0f}) scale({s})">'
        f'<g class="wreath-bloom" style="animation-delay:{i * .54:.2f}s"><use href="#wf"/></g></g>'
    )

buds = []
for i in range(6):
    a = i * 60.0 + 30
    rad = math.radians(a)
    x, y = CX + (R + 22) * math.cos(rad), CY + (R + 22) * math.sin(rad)
    buds.append(f'<g transform="translate({x:.1f} {y:.1f}) rotate({a + 90:.0f}) scale(1.2)"><use href="#wb"/></g>')

wreath = f'''<svg viewBox="0 0 340 300" aria-hidden="true" focusable="false">
<defs>
<path id="wl" d="M0 0 Q15 -11 32 -4 Q17 9 0 0Z" fill="#3F6E22"/>
<g id="wf" fill="#F6B8C6"><ellipse cx="0" cy="-9" rx="6.4" ry="9"/><ellipse cx="0" cy="-9" rx="6.4" ry="9" transform="rotate(72)"/><ellipse cx="0" cy="-9" rx="6.4" ry="9" transform="rotate(144)"/><ellipse cx="0" cy="-9" rx="6.4" ry="9" transform="rotate(216)"/><ellipse cx="0" cy="-9" rx="6.4" ry="9" transform="rotate(288)"/><circle r="4.1" fill="#F2C230"/></g>
<g id="wb" fill="#EFA6B8"><ellipse cx="0" cy="-5.5" rx="4.2" ry="5.5"/><ellipse cx="0" cy="-5.5" rx="4.2" ry="5.5" transform="rotate(90)"/><ellipse cx="0" cy="-5.5" rx="4.2" ry="5.5" transform="rotate(180)"/><ellipse cx="0" cy="-5.5" rx="4.2" ry="5.5" transform="rotate(270)"/><circle r="2.6" fill="#F2C230"/></g>
</defs>
<g class="wreath-spin">{''.join(leaves)}{''.join(buds)}</g>
<g>{''.join(blooms)}</g>
</svg>'''

open("/tmp/foot-waves.svg.txt", "w").write(waves)
open("/tmp/foot-wreath.svg.txt", "w").write(wreath)
print("waves", len(waves), "wreath", len(wreath))
