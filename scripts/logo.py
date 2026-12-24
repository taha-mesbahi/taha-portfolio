#!/usr/bin/env python3
"""
Le logo de Qufla, au format des objets du site : public/objects/qufla.bin (points) et qufla-light.webp, qufla-dark.webp (logo plein).
Lancer : python3 scripts/logo.py chemin/vers/qufla/assets/icon.svg   (demande playwright et Pillow)
"""
import io
import json
import math
import pathlib
import re
import struct
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

here = pathlib.Path(__file__).resolve().parent.parent
palette = json.loads((here / "src/palette.json").read_text())
N, tint = palette["n"], palette["names"].index
EDGE, ETCH, ACCENT = 0, 1, 2
TILE = 860  # largeur du logo, dans le repère de 1000 unités des objets
svg = pathlib.Path(sys.argv[1]).read_text()
k = TILE / 824  # la tuile du logo mesure 824 dans son dessin de 1024

# ---- Le logo plein : une image de 1100 pixels pour 1300 unités, comme les autres objets
half = 650 / k
page_svg = re.sub(r'viewBox="[^"]*"', f'viewBox="{512 - half:.2f} {512 - half:.2f} {2 * half:.2f} {2 * half:.2f}" width="1100" height="1100"', svg, count=1)
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1100, "height": 1100})
    page.set_content(f'<body style="margin:0">{page_svg}</body>')
    logo = Image.open(io.BytesIO(page.screenshot(omit_background=True))).convert("RGBA")
    browser.close()
for mode in ("light", "dark"):
    logo.save(here / f"public/objects/qufla-{mode}.webp", quality=88, method=6, alpha_quality=90)

# ---- Les traits : l'étoile à huit branches, ses facettes et la serrure. Le fond vert vient avec le logo plein.
R, r = 322, 322 * math.cos(math.pi / 4) / math.cos(math.pi / 8)
at = lambda q, d: (q * math.sin(math.radians(d)), -q * math.cos(math.radians(d)))
arc = lambda cx, cy, q, a, b, n: [(cx + q * math.cos(math.radians(a + (b - a) * i / n)), cy + q * math.sin(math.radians(a + (b - a) * i / n))) for i in range(n + 1)]
star = [at(R if i % 2 == 0 else r, i * 22.5) for i in range(17)]
# La serrure, reprise du dessin : un cercle de rayon 72 centré 36 au-dessus du milieu, puis un pied évasé
key = arc(0, -36, 72, 116, 424, 40) + [(55.4, 102.2), (57, 110), (53, 115), (46.1, 116.6), (-46.1, 116.6), (-53, 115), (-57, 110), (-55.4, 102.2), (-31.6, 28.7)]
inside = lambda x, y: math.hypot(x, y + 36) < 78 or (-36 < y < 122 and abs(x) < 36 + max(0, y - 28.7) * 0.34)
strokes = [(star, EDGE, "dark"), (key, ACCENT, "green")]
strokes += [([at(20, i * 22.5), at(R if i % 2 == 0 else r, i * 22.5)], ETCH, "dark") for i in range(16)]


def walk(gap):
    out = []
    for line, kind, color in strokes:
        step = gap * (1.75 if kind == ETCH else 1)
        carry = step / 2
        for (ax, ay), (bx, by) in zip(line, line[1:]):
            length = math.hypot(bx - ax, by - ay)
            while carry <= length:
                x, y = ax + (bx - ax) * carry / length, ay + (by - ay) * carry / length
                if kind != ETCH or not inside(x, y):
                    out.append((x * k, y * k, kind, color))
                carry += step
            carry -= length
    return out


low, high = 0.5, 60
for _ in range(40):
    gap = (low + high) / 2
    low, high = (gap, high) if len(walk(gap)) >= N else (low, gap)
points = walk(low)
extra = len(points) - N
drop = {int((i + 0.5) * len(points) / extra) for i in range(extra)} if extra else set()
points = [(*q, round(i / N * 255)) for i, q in enumerate(q for i, q in enumerate(points) if i not in drop)]
assert len(points) == N, len(points)


def hilbert(x, y):
    """Le même ordre que scripts/objects.mjs : deux points voisins gardent des rangs voisins."""
    d, px, py, step = 0, *(max(0, min(255, round((v + 520) / 4.08))) for v in (x, y)), 128
    while step:
        rx, ry = int(bool(px & step)), int(bool(py & step))
        d += step * step * ((3 * rx) ^ ry)
        if not ry:
            if rx:
                px, py = 255 - px, 255 - py
            px, py = py, px
        step >>= 1
    return d


points.sort(key=lambda q: hilbert(q[0], q[1]))
data = struct.pack("<f", low * k) + b"".join(struct.pack("<hhBB", round(x * 20), round(y * 20), kind | (tint(color) << 2), min(255, rank)) for x, y, kind, color, rank in points)
(here / "public/objects/qufla.bin").write_bytes(data)
print(f"qufla : {N} points, écart {low * k:.1f},", *(f"{(here / f'public/objects/qufla-{m}.webp').stat().st_size // 1024} Ko" for m in ("light", "dark")))
