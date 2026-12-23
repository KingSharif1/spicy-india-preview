"""Convert a string in a TTF to a single SVG path, laid out left-to-right.

Usage: python3 mkpaths.py <font.ttf> <text> <font-size-px> [tracking-px] [instance:wght=900,wdth=100]
Prints: path d, advance width, and the em box scale used.
"""
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.varLib.instancer import instantiateVariableFont


def build(path, text, size, tracking=0.0, instance=None):
    font = TTFont(path)
    if instance and "fvar" in font:
        font = instantiateVariableFont(font, instance, inplace=True)
    upm = font["head"].unitsPerEm
    scale = size / upm
    cmap = font.getBestCmap()
    gs = font.getGlyphSet()
    hmtx = font["hmtx"]
    kern = None
    pen_out = SVGPathPen(gs, ntos=lambda v: f"{v:.2f}")
    x = 0.0
    for ch in text:
        gname = cmap.get(ord(ch))
        if gname is None:
            x += size * 0.3
            continue
        tp = TransformPen(pen_out, (scale, 0, 0, -scale, x, 0))
        gs[gname].draw(tp)
        adv = hmtx[gname][0] * scale
        x += adv + tracking
    if text:
        x -= tracking
    return pen_out.getCommands(), x


if __name__ == "__main__":
    fp, text, size = sys.argv[1], sys.argv[2], float(sys.argv[3])
    tracking = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0
    inst = None
    if len(sys.argv) > 5 and sys.argv[5]:
        inst = {}
        for part in sys.argv[5].split(","):
            k, v = part.split("=")
            inst[k] = float(v)
    d, w = build(fp, text, size, tracking, inst)
    print("WIDTH", round(w, 2))
    print("D", d)
