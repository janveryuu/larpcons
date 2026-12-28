"""Writes build/big.html: a few words at headline size."""
import base64
from pathlib import Path
root = Path(__file__).parent.parent
f = base64.b64encode((root / "dist/LarpconsDisplay-Variable.woff2").read_bytes()).decode()
rows = "".join(f"<div style=\"font-weight:{w};font-variation-settings:'ROND' {r}\">Good icons change<br>Early Cargo &amp; 2026</div>" for w, r in [(550, 60), (600, 100), (420, 0)])
(root / "build/big.html").write_text(f"<!doctype html><meta charset=utf-8><style>@font-face{{font-family:D;src:url(data:font/woff2;base64,{f});font-weight:300 800}}body{{font:118px/1.05 D;letter-spacing:-.03em;background:#fff;color:#111;margin:20px}}</style>{rows}", encoding="utf8")
