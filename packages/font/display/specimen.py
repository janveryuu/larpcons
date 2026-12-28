"""Writes build/display.html, a page for judging the display font by eye."""
import base64
from pathlib import Path
root = Path(__file__).parent.parent
f = base64.b64encode((root / "dist/LarpconsDisplay-Variable.woff2").read_bytes()).decode()
rows = [("abcdefghijklmnopqrstuvwxyz", 64), ("ABCDEFGHIJKLMNOPQRSTUVWXYZ", 60), ("0123456789 &@#$%€£¥₱?!", 60), ("“Quote” ‘it’ (a) [b] {c} *+−=<>~ .,:; →←↑↓ ©®™ «» /\\|", 44), ("ñéüçåøæœßðþ ÑÉÜÇÅØÆŒ", 50)]
css = f"@font-face{{font-family:D;src:url(data:font/woff2;base64,{f});font-weight:300 800}}body{{font-family:D;margin:24px;background:#fff;color:#111;font-feature-settings:'kern'}}div{{line-height:1.15;white-space:nowrap}}small{{font:11px sans-serif;color:#888}}"
out = []
for w, r in [(550, 60), (300, 60), (800, 60), (550, 0), (550, 100)]:
    out.append(f"<small>{w} / {r}</small>")
    for t, s in (rows if (w, r) in [(550, 60), (800, 60)] else rows[:3]):
        out.append(f'<div style="font-size:{s}px;font-weight:{w};font-variation-settings:\'ROND\' {r}">{t.replace("<","&lt;")}</div>')
for w, r in [(500, 40), (650, 70), (300, 0)]:
    out.append(f'<div style="font-size:92px;font-weight:{w};font-variation-settings:\'ROND\' {r};letter-spacing:-.025em;line-height:1">Icons, type and motion<br>Tomorrow Vary Wave Rx</div>')
(root / "build/display.html").write_text(f"<!doctype html><meta charset=utf-8><style>{css}</style>" + "".join(out), encoding="utf8")
