"""Writes build/text.html: the text family beside Allo, at reading sizes."""
import base64, sys
from pathlib import Path
root = Path(__file__).parent.parent
b = lambda p: base64.b64encode(Path(p).read_bytes()).decode()
allo = next(iter(sorted((root / "build").glob("allo-*/**/*ariable*.woff2"))), None)
faces = [("Larpcons Text", b(root / "dist/LarpconsText-Latin.woff2"))] + ([("Allo", b(allo))] if allo else [])
para = "Good text disappears. You read a paragraph, not the letters, so every curve has to be calm enough to forget. Il1 O0 rn m, 2026 &amp; ₱1,250.00 “quoted” señor café."
css = "".join(f"@font-face{{font-family:'{n}';src:url(data:font/woff2;base64,{d});font-weight:100 900}}" for n, d in faces)
col = ""
for n, _ in faces:
    col += f"<section style=\"font-family:'{n}'\"><small>{n}</small>"
    for size, w, r in [(56, 560, 60), (34, 400, 0), (34, 400, 60), (34, 700, 100), (18, 400, 60), (16, 400, 100), (14, 400, 60), (13, 500, 0)]:
        text = "Hamburgefonstiv all ill" if size > 50 else "abcdefghijklmnopqrstuvwxyz RSGQ&amp;" if size > 30 else para
        col += f"<p style=\"font-size:{size}px;font-weight:{w};font-variation-settings:'ROND' {r}\">{text}</p>"
    col += "</section>"
(root / "build/text.html").write_text(f"<!doctype html><meta charset=utf-8><style>{css}body{{background:#fff;color:#111;margin:24px;display:grid;grid-template-columns:1fr 1fr;gap:40px}}p{{margin:.5em 0;line-height:1.45}}small{{font:12px sans-serif;color:#777}}</style>{col}", encoding="utf8")
print("compared with", allo)
