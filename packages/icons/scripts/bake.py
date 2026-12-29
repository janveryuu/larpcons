"""Turns drawn parts into finished single-colour paths: cuts the gaps, outlines the Line style."""
import json, sys
from concurrent.futures import ProcessPoolExecutor
from fontTools.svgLib.path import parse_path
import pathops

GAP = 1.2       # the distance between two parts when there is only one colour
SEAM = 0.05     # parts that touch reach this far under each other, so no light shows between them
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


OP = pathops.PathOp


def shrunk(p, by):
    s = pathops.Path(p)
    s.stroke(by * 2, pathops.LineCap.BUTT_CAP, pathops.LineJoin.ROUND_JOIN, 4)
    s.convertConicsToQuads(0.01)
    return pathops.op(p, s, OP.DIFFERENCE)


def sealed(p):
    whole = pathops.Path()
    for contour in p.contours:
        one = pathops.Path()
        contour.draw(one.getPen())
        one = pathops.Path(one, fillType=pathops.FillType.EVEN_ODD)
        whole = one if whole.bounds == (0, 0, 0, 0) else pathops.op(whole, one, OP.UNION)
    return whole


def bake(job):
    name, parts = job
    out = {"solid": [], "cut": [], "line": []}
    shape = {p["id"]: load(p["d"]) for p in parts}
    thin = {p["id"]: load(p["line"]) for p in parts}
    for p in parts:
        host = p.get("in")
        if host:
            shape[p["id"]] = pathops.op(shape[p["id"]], shape[host], OP.INTERSECTION)
            thin[p["id"]] = pathops.op(thin[p["id"]], shape[host], OP.INTERSECTION)
    # What a part takes away from the parts behind it
    block = {p["id"]: (sealed(shape[p["id"]]) if p.get("seal") else shape[p["id"]]) for p in parts}
    edge = {p["id"]: (sealed(thin[p["id"]]) if p.get("seal") else thin[p["id"]]) for p in parts}
    faults, notes = [], []
    for style in list(out):
        used = [p for p in parts if not p.get("only") or style in p["only"]]
        for i, p in enumerate(used):
            me, above = p["id"], used[i + 1:]
            if style == "line":
                if p.get("way") == "skip": continue
                CLOSED.clear()
                s = thin[me] if p.get("way") == "ink" else inner_line(thin[me], LINE)
                if CLOSED: notes.append(f"{me} {CLOSED}")
                for q in above:
                    if q.get("way") == "skip": continue
                    room = q.get("clear") or 0
                    s = pathops.op(s, grown(edge[q["id"]], 0.9) if room else edge[q["id"]], OP.DIFFERENCE)
            elif style == "cut":
                if p.get("cut") in ("skip", "hole"): continue
                s = shape[me]
                for q in above:
                    how = q.get("cut") or "gap"
                    if how == "gap": s = pathops.op(s, grown(block[q["id"]], GAP), OP.DIFFERENCE)
                    if how == "hole": s = pathops.op(s, shape[q["id"]], OP.DIFFERENCE)
            else:
                s = shape[me]
                for q in above:
                    room = q.get("clear") or 0
                    # A bright detail covers what it lies on. Leaving that whole keeps it whole when the detail moves.
                    if not room and q["tone"] == 1 and q.get("in"): continue
                    s = pathops.op(s, grown(block[q["id"]], room) if room else shrunk(shape[q["id"]], SEAM), OP.DIFFERENCE)
            if abs(s.area) < 0.02 or s.bounds == (0, 0, 0, 0):
                faults.append(f"{style}: {me} is empty")
                continue
            b = s.bounds
            out[style].append({"id": me, "tone": p["tone"], "d": emit(s), "area": round(abs(s.area), 2)})
            if min(b) < 0.3 or max(b) > 23.7: faults.append(f"{style}: {me} leaves the grid {[round(v, 2) for v in b]}")
    out["whole"] = [{"id": p["id"], "tone": p["tone"], "in": p.get("in"), "d": emit(shape[p["id"]])} for p in parts if not p.get("only") or "solid" in p["only"]]
    return name, out, faults, notes


if __name__ == "__main__":
    jobs = json.load(open(sys.argv[1], encoding="utf8"))
    with ProcessPoolExecutor(6) as ex:
        done = list(ex.map(bake, jobs.items(), chunksize=6))
    result = {name: out for name, out, _, _ in done}
    for name, _, faults, _ in done:
        for f in faults: print(f"  {name}  {f}")
    json.dump(result, open(sys.argv[2], "w", encoding="utf8"))
    if any(f for _, _, f, _ in done) and "--draft" not in sys.argv: sys.exit("Fix the drawings above.")
    if "--notes" in sys.argv:
        for name, _, _, notes in done:
            if notes: print(f"  {name}  closed {'; '.join(notes)}")
    print(f"baked {len(result)} drawings")
