"""Turns drawn parts into finished single-colour paths: cuts the gaps, outlines the Line style."""
import json, sys
from concurrent.futures import ProcessPoolExecutor
from fontTools.svgLib.path import parse_path
import pathops

GAP = 1.35      # the constant distance between two parts
LINE = 1.5      # Line style weight, measured inward from the shape's edge
OPEN = 1.0      # an opening narrower than this closes, because it would show as a grey hairline


def load(ds):
    whole = pathops.Path()
    for d in ds:
        p = pathops.Path(fillType=pathops.FillType.EVEN_ODD)
        parse_path(d, p.getPen(glyphSet=None))
        p.simplify(fix_winding=True, keep_starting_points=False)
        whole = p if whole.bounds == (0, 0, 0, 0) else pathops.op(whole, p, pathops.PathOp.UNION)
    return whole


def grown(p, by):
    s = pathops.Path(p)
    s.stroke(by * 2, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4)
    s.convertConicsToQuads(0.01)
    return pathops.op(p, s, pathops.PathOp.UNION)


def inner_line(p, w):
    s = pathops.Path(p)
    s.stroke(w * 2, pathops.LineCap.BUTT_CAP, pathops.LineJoin.ROUND_JOIN, 4)
    s.convertConicsToQuads(0.01)
    ring = pathops.op(s, p, pathops.PathOp.INTERSECTION)
    for hole in openings(p, ring):
        edge = pathops.Path(hole)
        edge.stroke(OPEN, pathops.LineCap.BUTT_CAP, pathops.LineJoin.ROUND_JOIN, 4)
        edge.convertConicsToQuads(0.01)
        if abs(pathops.op(hole, edge, pathops.PathOp.DIFFERENCE).area) < 0.02:
            ring = pathops.op(ring, grown(hole, 0.05), pathops.PathOp.UNION)
            CLOSED.append(round(abs(hole.area), 2))
    return ring


CLOSED = []


def openings(p, ring):
    """The empty areas a line leaves inside its shape, one path each."""
    rest = pathops.op(p, ring, pathops.PathOp.DIFFERENCE)
    for contour in rest.contours:
        one = pathops.Path()
        contour.draw(one.getPen())
        if abs(one.area) > 0.001: yield one


def n(v):
    s = f"{v:.2f}".rstrip("0").rstrip(".")
    s = "0" if s in ("-0", "") else s
    return s.replace("0.", ".", 1) if s.startswith("0.") else s.replace("-0.", "-.", 1) if s.startswith("-0.") else s


def nums(vals):
    out = ""
    for v in vals:
        s = n(v)
        out += s if not out or s[0] == "-" else " " + s
    return out


def emit(p):
    p = pathops.Path(p)
    p.convertConicsToQuads(0.01)
    V = pathops.PathVerb
    letter = {V.MOVE: "M", V.LINE: "L", V.QUAD: "Q", V.CUBIC: "C"}
    d = ""
    for verb, pts in p:
        d += "Z" if verb == V.CLOSE else letter[verb] + nums([c for q in pts for c in q])
    return d


def bake(job):
    name, parts = job
    out = {"cut": [], "duo": [], "line": []}
    shape = {p["id"]: load(p["d"]) for p in parts}
    lined = {p["id"]: load(p["line"]) for p in parts}
    tones = {p["id"]: p["tone"] for p in parts}
    marks = {p["id"] for p in parts if p.get("on")}
    faults, notes = [], []
    for style in out:
        drawn = []
        src = lined if style == "line" else shape
        for p in parts:
            if p.get("only") and style not in p["only"]: continue
            if p.get("on") and (style == "cut" or (style == "duo" and tones[p["on"]] == 1)): continue
            s = src[p["id"]]
            if style == "line" and not p.get("ink"):
                CLOSED.clear()
                s = inner_line(s, LINE)
                if CLOSED: notes.append(f"{p['id']} {CLOSED}")
            for g in p.get("gap") or []:
                if g not in src: continue
                s = pathops.op(s, grown(src[g], GAP), pathops.PathOp.DIFFERENCE)
            if style == "cut" or (style == "duo" and p["tone"] == 1):
                for m in parts:
                    if m.get("on") == p["id"]:
                        s = pathops.op(s, shape[m["id"]], pathops.PathOp.DIFFERENCE)
            b = s.bounds
            out[style].append({"id": p["id"], "tone": p["tone"], "d": emit(s), "area": round(abs(s.area), 2)})
            if abs(s.area) < 0.5: faults.append(f"{style}: {p['id']} is almost empty")
            if min(b) < 0.35 or max(b) > 23.65: faults.append(f"{style}: {p['id']} leaves the grid {[round(v, 2) for v in b]}")
            if style != "line" and p["id"] not in marks and not p.get("touch"):
                near = grown(s, 1.0)
                for other, q in drawn:
                    if abs(pathops.op(near, q, pathops.PathOp.INTERSECTION).area) > 0.05: faults.append(f"{style}: {p['id']} touches {other}")
                drawn.append((p["id"], s))
    return name, out, faults, notes


if __name__ == "__main__":
    jobs = json.load(open(sys.argv[1], encoding="utf8"))
    with ProcessPoolExecutor(6) as ex:
        done = list(ex.map(bake, jobs.items(), chunksize=6))
    result = {name: out for name, out, _, _ in done}
    for name, _, faults, _ in done:
        for f in faults: print(f"  {name}  {f}")
    if any(f for _, _, f, _ in done): sys.exit("Fix the drawings above.")
    json.dump(result, open(sys.argv[2], "w", encoding="utf8"))
    if "--notes" in sys.argv or len(sys.argv) > 3:
        for name, _, _, notes in done:
            if notes: print(f"  {name}  closed {'; '.join(notes)}")
    print(f"baked {len(result)} drawings")
