"""Builds the text family from Allo's masters.

    python text/build.py masters      read the sources into build/masters (once; add 0/4 … 3/4 to split the work)
    python text/build.py variable     the upright variable font, from build/masters
    python text/build.py web          a small file for websites, made from the variable font
    python text/build.py obliques     the nine static obliques

Allo (Josh Puckett, OFL) began from Inter (Rasmus Andersson, OFL). What changes here, in every master:
  1. Bowls are squarer: each quarter-turn curve is pulled towards its corner, to match the icons.
  2. Everything is 3% narrower.
  3. The tailed l is the default. The straight one moves to cv03.
The pinned Allo source is downloaded once into build/ and never edited.
"""
import math, pickle, re, sys, tarfile, urllib.request
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BUILD, DIST = ROOT / "build", ROOT / "dist"
COMMIT = "966975b4ea954dcdbb8eabd15e4fbfa313433775"
SRC = BUILD / f"allo-{COMMIT}"
ARCHIVE = BUILD / "allo.tar.gz"
FAMILY = "Larpcons Text"
VERSION = (0, 1)

SQUARE = 0.2    # how far each bowl curve moves towards a corner, 0 to 1
NARROW = 0.97
BOWL = 44       # shorter curves are corners, which belong to the ROND axis
SLANT = math.tan(math.radians(9))
CREDIT = ("Copyright 2026 The Larpcons Authors. Based on Allo, Copyright 2026 Josh Puckett (https://joshpuckett.me). "
          "Portions Copyright (c) 2016 The Inter Project Authors (https://github.com/rsms/inter)")
TAILED = ["l", "lacute", "lcaron", "lcommaaccent", "ldot", "ldotbelow", "lslash"]


def fetch():
    BUILD.mkdir(parents=True, exist_ok=True)
    url = f"https://codeload.github.com/joshpuckett/allo/tar.gz/{COMMIT}"
    if not ARCHIVE.exists():
        with urllib.request.urlopen(url, timeout=120) as r: ARCHIVE.write_bytes(r.read())
    if not SRC.exists():
        with tarfile.open(ARCHIVE) as t: t.extractall(BUILD, filter="data")


def quarters(glyph, least=0.0, slant=0.0):
    """Curves that turn from horizontal to vertical, or back: {(contour, index of first handle)}"""
    found = set()
    for ci, c in enumerate(glyph.contours):
        pts = c.points
        n = len(pts)
        for i, p in enumerate(pts):
            if p.segmentType != "curve": continue
            on0, h1, h2 = pts[i - 3], pts[i - 2], pts[i - 1]
            if h1.segmentType or h2.segmentType: continue
            x = lambda q: q.x - q.y * slant
            a, b = (x(h1) - x(on0), h1.y - on0.y), (x(p) - x(h2), p.y - h2.y)
            w, h = abs(x(p) - x(on0)), abs(p.y - on0.y)
            if min(w, h) <= least: continue
            flat = lambda v: abs(v[1]) <= 1.5 < abs(v[0])
            tall = lambda v: abs(v[0]) <= 1.5 < abs(v[1])
            if (flat(a) and tall(b)) or (tall(a) and flat(b)): found.add((ci, (i - 2) % n))
    return found


def pull(on, off, span):
    if span < 1: return
    dx, dy = off.x - on.x, off.y - on.y
    k = math.hypot(dx, dy) / span
    if not 0.05 < k < 1: return
    s = (k + (1 - k) * SQUARE) / k
    off.x, off.y = on.x + dx * s, on.y + dy * s


def reshape(glyph, bowls, slant=0.0):
    for ci, i in bowls:
        pts = glyph.contours[ci].points
        n = len(pts)
        on0, h1, h2, on3 = pts[(i - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        if slant:
            for q in (on0, h1, h2, on3): q.x -= q.y * slant
        w, h = abs(on3.x - on0.x), abs(on3.y - on0.y)
        first_flat = abs(h1.x - on0.x) >= abs(h1.y - on0.y)
        pull(on0, h1, w if first_flat else h)
        pull(on3, h2, h if first_flat else w)
        if slant:
            for q in (on0, h1, h2, on3): q.x += q.y * slant


def narrow(font):
    for layer in font.layers:
        for g in layer:
            for c in g.contours:
                for p in c.points: p.x *= NARROW
            for a in g.anchors: a.x *= NARROW
            for c in g.components:
                t = list(c.transformation); t[4] *= NARROW; c.transformation = type(c.transformation)(*t)
            g.width = round(g.width * NARROW)
    for pair in list(font.kerning): font.kerning[pair] = round(font.kerning[pair] * NARROW)


def swap_l(font):
    for name in TAILED:
        alt = f"{name}.ss02"
        if name in font and alt in font:
            codes = list(font[name].unicodes)
            if codes: font[name].unicodes, font[alt].unicodes = [], codes
    fea = font.features.text or ""
    m = re.search(r"feature cv03 \{.*?\} cv03;", fea, re.S)
    if m:
        block = re.sub(r"sub (\S+) by (\S+);", r"sub \2 by \1;", m[0]).replace("Tailed l", "Straight l")
        font.features.text = fea[:m.start()] + block + fea[m.end():]


def rename(font, family):
    i = font.info
    for key in ("familyName", "openTypeNamePreferredFamilyName", "styleMapFamilyName", "openTypeNameUniqueID",
                "postscriptFontName", "postscriptFullName", "openTypeNameCompatibleFullName", "openTypeNameWWSFamilyName"):
        v = getattr(i, key, None)
        if v:
            new = family.replace(" ", "") if key == "postscriptFontName" else family
            setattr(i, key, re.sub(r"Allo ?Variable|Allo", new, v))
    i.copyright = CREDIT
    i.trademark = None
    i.openTypeNameDesigner = "The Larpcons Authors, after Josh Puckett and Rasmus Andersson"
    i.openTypeNameDesignerURL = i.openTypeNameManufacturerURL = None
    i.openTypeNameManufacturer = "Larpcons"
    i.openTypeNameDescription = None
    i.versionMajor, i.versionMinor = VERSION
    i.openTypeNameVersion = None


def masters(part="0/1"):
    """The sources are 50,000 small files. Repacking the archive in memory avoids opening each one."""
    import tempfile, zipfile
    import ufoLib2
    index, count = map(int, part.split("/"))
    out = BUILD / "masters"
    out.mkdir(parents=True, exist_ok=True)
    packs = {}
    with tarfile.open(ARCHIVE) as t:
        for m in t:
            hit = re.search(r"/sources/masters/([^/]+)\.ufo/(.+)", m.name)
            if hit and m.isfile() and not (out / f"{hit[1]}.pickle").exists(): packs.setdefault(hit[1], []).append((hit[2], t.extractfile(m).read()))
    print(len(packs), "masters read", flush=True)
    for name, files in list(packs.items())[index::count]:
        with tempfile.TemporaryDirectory() as d:
            z = Path(d) / f"{name}.ufoz"
            with zipfile.ZipFile(z, "w") as f:
                for path, data in files: f.writestr(f"{name}.ufo/{path}", data)
            font = ufoLib2.Font.open(z, lazy=False)
            font._reader = None
        part_file = out / f"{name}.part"
        part_file.write_bytes(pickle.dumps(font, pickle.HIGHEST_PROTOCOL))
        part_file.replace(out / f"{name}.pickle")
        print(name, flush=True)


def variable():
    sys.path.insert(0, str(SRC))
    import build as allo
    from fontTools.designspaceLib import DesignSpaceDocument
    from ufo2ft import compileVariableTTF
    ds = DesignSpaceDocument.fromfile(SRC / "sources/Allo.designspace")
    fonts = {}
    for s in ds.sources:
        name = Path(s.filename).stem
        if name not in fonts: fonts[name] = pickle.loads((BUILD / f"masters/{name}.pickle").read_bytes())
        s.font = fonts[name]
    print(f"{len(fonts)} masters loaded", flush=True)
    # Which curves are bowls is decided once, on the sharp Regular, so all masters stay compatible.
    sharp = next(s.font for s in ds.sources if s.filename.endswith("opsz14-wght400-ROND0.ufo"))
    bowls = {g.name: quarters(g, BOWL) for g in sharp}
    seen = set()
    for s in ds.sources:
        if id(s.font) in seen: continue
        seen.add(id(s.font))
        for layer in s.font.layers:
            for g in layer: reshape(g, bowls.get(g.name, ()))
        narrow(s.font); swap_l(s.font); rename(s.font, FAMILY)
    print(f"reshaped {sum(map(len, bowls.values()))} curves in {len(seen)} masters", flush=True)
    for i in ds.instances:
        i.familyName = FAMILY
        i.postScriptFontName = f"{FAMILY.replace(' ', '')}-{i.styleName.replace(' ', '')}"
        i.localisedStyleName = {"en": i.styleName, **i.localisedStyleName}
    tt = compileVariableTTF(ds, useProductionNames=False, flattenComponents=True)
    allo.exact_small(tt, allo.CONFIG["smallShift"])
    allo.drop_unreachable(tt)
    allo.smooth_unhinted(tt)
    save(tt, "LarpconsText-Variable")
    # Lighter web file: Latin only, for sites that do not need Cyrillic or Vietnamese.
    latin(tt, "LarpconsText-Latin")


def web():
    """The file most sites should load: Western European letters, weights 400 to 700, all of ROND."""
    from fontTools import subset
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont
    tt = TTFont(DIST / "LarpconsText-Variable.ttf")
    o = subset.Options(layout_features=["kern", "mark", "mkmk", "ccmp", "locl", "calt", "tnum", "cv03"], name_IDs=["*"], notdef_outline=True, glyph_names=False)
    s = subset.Subsetter(o)
    s.populate(unicodes=[*range(0x20, 0x7F), *range(0xA0, 0x100), 0x152, 0x153, 0x160, 0x161, 0x178, 0x17D, 0x17E, 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x20AC, 0x20B1, 0x2122, *range(0x2190, 0x2194), 0x2212, 0x2318])
    s.subset(tt)
    tt = instantiateVariableFont(tt, {"opsz": 16, "wght": (400, 400, 700)})
    tt.flavor = "woff2"
    tt.save(DIST / "LarpconsText-Web.woff2")
    print("LarpconsText-Web", (DIST / "LarpconsText-Web.woff2").stat().st_size // 1024, "KB,", len(tt.getGlyphOrder()), "glyphs")


def latin(tt, stem):
    from fontTools import subset
    o = subset.Options(layout_features=["*"], name_IDs=["*"], notdef_outline=True, glyph_names=False)
    s = subset.Subsetter(o)
    keep = [*range(0x20, 0x180), *range(0x2010, 0x2030), 0x2032, 0x2033, 0x2039, 0x203A, 0x2044, *range(0x2070, 0x2090),
            0x20AC, 0x20B1, 0x2122, *range(0x2150, 0x215F), *range(0x2190, 0x219A), 0x21D2, 0x2212, 0x2260, 0x2264, 0x2265, 0x2318, 0x2713, 0x2715]
    s.populate(unicodes=keep); s.subset(tt)
    tt.flavor = "woff2"; tt.save(DIST / f"{stem}.woff2")


def save(tt, stem):
    DIST.mkdir(exist_ok=True)
    tt.flavor = None; tt.save(DIST / f"{stem}.ttf")
    tt.flavor = "woff2"; tt.save(DIST / f"{stem}.woff2"); tt.flavor = None
    print(stem, (DIST / f"{stem}.woff2").stat().st_size // 1024, "KB woff2", flush=True)


def oblique(path):
    import ufoLib2
    from ufo2ft import compileTTF
    f = ufoLib2.Font.open(path)
    for g in f: reshape(g, quarters(g, 118, SLANT), SLANT)
    narrow(f); swap_l(f); rename(f, FAMILY)
    tt = compileTTF(f, removeOverlaps=False, useProductionNames=False)
    tt.flavor = "woff2"
    DIST.mkdir(exist_ok=True)
    tt.save(DIST / f"{Path(path).stem.replace('Allo', 'LarpconsText')}.woff2")
    return Path(path).stem


if __name__ == "__main__":
    fetch()
    if sys.argv[1:] == ["obliques"]:
        with ProcessPoolExecutor(4) as ex:
            for n in ex.map(oblique, sorted(map(str, (SRC / "sources/static").glob("*Oblique.ufo")))): print(n, flush=True)
    elif sys.argv[1:2] == ["masters"]: masters(*sys.argv[2:])
    elif sys.argv[1:] == ["web"]: web()
    else: variable()
