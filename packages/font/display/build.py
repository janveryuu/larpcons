"""Turns the drawings from masters.mjs into the Shipcons Display variable font."""
import json, sys
from pathlib import Path

import ufo2ft
from fontTools.designspaceLib import AxisDescriptor, DesignSpaceDocument, InstanceDescriptor, SourceDescriptor
from fontTools import agl, subset
from ufoLib2 import Font
from ufoLib2.objects import Anchor, Component, Contour, Point

HERE = Path(__file__).parent
DIST = HERE.parent / "dist"
BUILD = HERE.parent / "build"
DIST.mkdir(exist_ok=True)
FAMILY = "Shipcons Display"
XH, CAP, ASC, DESC = 530, 710, 750, -200

data = json.loads((BUILD / "display.json").read_text())
COMB = {"gravecomb": 0x300, "acutecomb": 0x301, "circumflexcomb": 0x302, "tildecomb": 0x303, "macroncomb": 0x304, "dieresiscomb": 0x308, "ringcomb": 0x30A, "caroncomb": 0x30C, "cedillacomb": 0x327}
SPACING = {"grave": ("gravecomb", 0x60), "acute": ("acutecomb", 0xB4), "dieresis": ("dieresiscomb", 0xA8), "macron": ("macroncomb", 0xAF), "cedilla": ("cedillacomb", 0xB8), "circumflex": ("circumflexcomb", 0x2C6), "tilde": ("tildecomb", 0x2DC), "ring": ("ringcomb", 0x2DA), "caron": ("caroncomb", 0x2C7)}
SAME = {"space": [0x20, 0xA0], "hyphen": [0x2D, 0xAD, 0x2010, 0x2011], "periodcentered": [0xB7, 0x2219], "mu": [0xB5, 0x3BC]}

L = {  # letters that share a left or right shape kern together
    "A": "A Agrave Aacute Acircumflex Adieresis Atilde Aring Amacron", "O": "O Q C G Ograve Oacute Ocircumflex Odieresis Otilde Omacron Ccedilla",
    "T": "T", "V": "V W", "Y": "Y Yacute Ydieresis", "L": "L", "P": "P", "F": "F", "K": "K X", "D": "D O Q Ograve Oacute Ocircumflex Odieresis Otilde Omacron",
    "a": "a agrave aacute acircumflex adieresis atilde aring amacron", "o": "o c d e g q ograve oacute ocircumflex odieresis otilde omacron ccedilla egrave eacute ecircumflex edieresis emacron",
    "or": "o b p e ograve oacute ocircumflex odieresis otilde omacron egrave eacute ecircumflex edieresis emacron", "v": "v w y yacute ydieresis", "r": "r", "f": "f", "t": "t", "k": "k x",
    "n": "n m p r u", "dot": "period comma ellipsis", "dash": "hyphen endash emdash", "quote": "quotesingle quotedbl quoteright quoteleft quotedblright quotedblleft", "s": "s scaron", "seven": "seven", "J": "J",
}
KERN = """A T -64|A V -50|A Y -70|A O -14|A v -26|A quote -60|A t -14|T A -64|T a -78|T o -82|T s -76|T n -56|T v -58|T dot -80|T dash -64|T O -14|T J -60
V A -50|V a -36|V o -40|V s -34|V n -22|V dot -76|V dash -34|V O -10|V J -40|Y A -70|Y a -66|Y o -74|Y s -64|Y n -48|Y v -30|Y dot -88|Y dash -66|Y O -22|Y J -58
L T -76|L V -64|L Y -80|L quote -80|L v -40|L O -20|L dash -30|P A -58|P dot -96|P J -60|P o -12|P a -10|F A -46|F dot -84|F J -56|F a -20|F o -16
K O -26|K o -24|K v -26|K dash -30|D T -14|D A -14|D V -10|D Y -22|D dot -18|D K -14|r dot -62|r a -10|r o -12|r dash -26|f dot -30|f o -8|f quote 30|v dot -52|v a -6|v o -4|v dash -10
k o -18|k dash -24|or v -4|or k -10|or quote -20|or dot -8|quote A -60|quote o -24|quote a -20|quote dot -60|dot quote -70|dash T -64|dash V -34|dash Y -66|dash v -10|seven dot -80|seven A -40|t o -6|t dash -14|or T -82|or V -40|or Y -74|a T -72|a V -34|a Y -66|n T -66|n Y -56|s T -70|s Y -60|v T -58"""


def codes(name):
    if name in SAME: return SAME[name]
    if name in COMB: return [COMB[name]]
    if name.startswith("uni"): return [int(name[3:], 16)]
    arrows = {"arrowleft": 0x2190, "arrowup": 0x2191, "arrowright": 0x2192, "arrowdown": 0x2193, "dotlessj": 0x237, "periodcentered": 0xB7}
    if name in arrows: return [arrows[name]]
    text = agl.toUnicode({"slash": "slash"}.get(name, name))
    return [ord(text)] if len(text) == 1 else []


def draw(glyph, contours):
    for contour in contours:
        points = []
        for op, *n in contour:
            if op == "C":
                points += [Point(n[0], n[1]), Point(n[2], n[3]), Point(n[4], n[5], "curve")]
            else:
                points.append(Point(n[0], n[1], "line"))
        glyph.contours.append(Contour(points))


def master(m):
    font = Font()
    glyphs = m["glyphs"]
    info = font.info
    info.familyName, info.styleName, info.unitsPerEm = FAMILY, f"w{m['weight']} r{m['round']}", 1000
    info.ascender, info.descender, info.xHeight, info.capHeight = ASC, DESC, XH, CAP
    info.openTypeHheaAscender = info.openTypeOS2TypoAscender = 960
    info.openTypeHheaDescender = info.openTypeOS2TypoDescender = -240
    info.openTypeHheaLineGap = info.openTypeOS2TypoLineGap = 0
    info.openTypeOS2WinAscent, info.openTypeOS2WinDescent = 1040, 260
    info.openTypeOS2Selection = [7]
    info.openTypeOS2VendorID = "SHIP"
    info.versionMajor, info.versionMinor = 1, 0
    info.copyright = "Copyright 2026 The Shipcons Project Authors"
    info.openTypeNameLicense = "This Font Software is licensed under the SIL Open Font License, Version 1.1."
    info.openTypeNameLicenseURL = "https://openfontlicense.org"
    for name, g in glyphs.items():
        out = font.newGlyph(name)
        out.width = round(g["width"])
        out.unicodes = [] if name == ".notdef" else codes(name)
        draw(out, g["contours"])
        for a, (x, y) in (g.get("anchors") or {}).items():
            out.anchors.append(Anchor(round(x), y, a))
    for name, (base, mark) in data["accents"].items():
        out = font.newGlyph(name)
        out.width = font[base].width
        out.unicodes = codes(name)
        spot = "bottom" if mark == "cedillacomb" else "top"
        x, y = next((a.x, a.y) for a in font[base].anchors if a.name == spot)
        out.components = [Component(base), Component(mark, (1, 0, 0, 1, x, y))]
    for name, (mark, code) in SPACING.items():
        out = font.newGlyph(name)
        out.width = 380
        out.unicodes = [code]
        out.components = [Component(mark, (1, 0, 0, 1, 190, 0 if name == "cedilla" else XH))]
    for key, names in L.items():
        members = [n for n in names.split() if n in font]
        font.groups[f"public.kern1.{key}"] = members
        font.groups[f"public.kern2.{key}"] = members
    # one glyph may sit in one group per side only
    for side in ("kern1", "kern2"):
        seen = set()
        order = sorted((k for k in font.groups if side in k), key=lambda k: (k.endswith(".D") if side == "kern2" else k.endswith(".O"), k.endswith(".or") if side == "kern2" else k.endswith(".o")))
        for k in order:
            font.groups[k] = [n for n in font.groups[k] if n not in seen]
            seen.update(font.groups[k])
    scale = 1.05 - 0.2 * (m["weight"] - 300) / 500
    for pair in KERN.replace("\n", "|").split("|"):
        a, b, value = pair.split()
        left, right = f"public.kern1.{a}", f"public.kern2.{b}"
        if font.groups.get(left) and font.groups.get(right):
            font.kerning[left, right] = round(int(value) * scale)
    return font


doc = DesignSpaceDocument()
for name, tag, low, default, high in [("Weight", "wght", 300, 550, 800), ("Roundness", "ROND", 0, 60, 100)]:
    doc.addAxis(AxisDescriptor(name=name, tag=tag, minimum=low, default=default, maximum=high))
for m in data["masters"]:
    doc.addSource(SourceDescriptor(font=master(m), name=f"{m['weight']}-{m['round']}", familyName=FAMILY, styleName=f"{m['weight']} {m['round']}", location={"Weight": m["weight"], "Roundness": m["round"] * 100}))
for name, w in [("Light", 300), ("Regular", 400), ("Medium", 500), ("SemiBold", 600), ("Bold", 700), ("ExtraBold", 800)]:
    doc.addInstance(InstanceDescriptor(familyName=FAMILY, styleName=name, location={"Weight": w, "Roundness": 60}))

font = ufo2ft.compileVariableTTF(doc, useProductionNames=False)
glyf = font["glyf"]
for name in font.getGlyphOrder():  # shapes overlap on purpose, tell the renderer
    g = glyf[name]
    if g.isComposite(): g.components[0].flags |= 0x0400
    elif g.numberOfContours > 0: g.flags[0] |= 0x40
for record in font["name"].names:
    if record.nameID in (1, 16): record.string = FAMILY
    if record.nameID in (2, 17): record.string = "Regular"
    if record.nameID == 4: record.string = FAMILY
    if record.nameID == 6: record.string = FAMILY.replace(" ", "")
font.save(DIST / "ShipconsDisplay-Variable.ttf")
font.flavor = "woff2"
font.save(DIST / "ShipconsDisplay-Variable.woff2")
missing = [chr(c) for c in [*range(0x20, 0x7F), *range(0xA0, 0x100)] if c not in font.getBestCmap()]
print(len(font.getGlyphOrder()), "glyphs", (DIST / "ShipconsDisplay-Variable.woff2").stat().st_size, "bytes; not drawn:", " ".join(missing))
