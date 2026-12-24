#!/usr/bin/env python3
"""
Les logos de Qufla et de Ronde, au format des objets du site : public/objects/<nom>.bin (points) et <nom>-light.webp, <nom>-dark.webp (logo plein).
Lancer : python3 scripts/logo.py <qufla ou ronde> chemin/vers/le/projet/assets/icon.svg   (demande playwright et Pillow)
"""
import io
import json
import math
import pathlib
import re
import struct
import sys

here = pathlib.Path(__file__).resolve().parent.parent
palette = json.loads((here / "src/palette.json").read_text())
N, tint = palette["n"], palette["names"].index
EDGE, ETCH, ACCENT = 0, 1, 2
TILE = 860  # largeur du logo, dans le repère de 1000 unités des objets
k = TILE / 824  # la tuile de chaque logo mesure 824 dans son dessin de 1024


def picture(name, svg):
    """Le logo plein : une image de 1100 pixels pour 1300 unités, comme les autres objets."""
    from PIL import Image
    from playwright.sync_api import sync_playwright

    half = 650 / k
    page_svg = re.sub(r'viewBox="[^"]*"', f'viewBox="{512 - half:.2f} {512 - half:.2f} {2 * half:.2f} {2 * half:.2f}" width="1100" height="1100"', svg, count=1)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1100, "height": 1100})
        page.set_content(f'<body style="margin:0">{page_svg}</body>')
        logo = Image.open(io.BytesIO(page.screenshot(omit_background=True))).convert("RGBA")
        browser.close()
    for mode in ("light", "dark"):
        logo.save(here / f"public/objects/{name}-{mode}.webp", quality=88, method=6, alpha_quality=90)


# ---- Les traits de chaque logo : (ligne, genre, couleur), et où la gravure doit s'effacer. Le fond vient avec le logo plein.
at = lambda q, d: (q * math.sin(math.radians(d)), -q * math.cos(math.radians(d)))
arc = lambda cx, cy, q, a, b, n: [(cx + q * math.cos(math.radians(a + (b - a) * i / n)), cy + q * math.sin(math.radians(a + (b - a) * i / n))) for i in range(n + 1)]


def qufla():
    """L'étoile à huit branches, ses facettes et la serrure."""
    R, r = 322, 322 * math.cos(math.pi / 4) / math.cos(math.pi / 8)
    star = [at(R if i % 2 == 0 else r, i * 22.5) for i in range(17)]
    # La serrure, reprise du dessin : un cercle de rayon 72 centré 36 au-dessus du milieu, puis un pied évasé
    key = arc(0, -36, 72, 116, 424, 40) + [(55.4, 102.2), (57, 110), (53, 115), (46.1, 116.6), (-46.1, 116.6), (-53, 115), (-57, 110), (-55.4, 102.2), (-31.6, 28.7)]
    hidden = lambda x, y: math.hypot(x, y + 36) < 78 or (-36 < y < 122 and abs(x) < 36 + max(0, y - 28.7) * 0.34)
    strokes = [(star, EDGE, "dark"), (key, ACCENT, "green")]
    return strokes + [([at(20, i * 22.5), at(R if i % 2 == 0 else r, i * 22.5)], ETCH, "dark") for i in range(16)], hidden


def ronde():
    """Le chemin du veilleur, sa lampe et la serrure qu'il garde."""
    lamp = (176.8, -176.8)
    in_lamp = lambda x, y: math.hypot(x - lamp[0], y - lamp[1]) < 74
    # Le chemin s'arrête à la lampe : ses deux bords partent d'un côté et reviennent de l'autre.
    path = lambda q: [p for p in arc(0, 0, q, -45, 315, 720) if not in_lamp(*p)]
    key = arc(0, -40, 70, 120.5, 419.5, 40) + [(62.2, 108.8), (62.4, 120), (57, 128.6), (44.5, 132.6), (-44.5, 132.6), (-57, 128.6), (-62.4, 120), (-62.2, 108.8), (-35.5, 20.3)]
    strokes = [(path(290), EDGE, "indigo"), (path(210), EDGE, "indigo"), (arc(*lamp, 68, 0, 360, 60), ACCENT, "yellow"), (arc(*lamp, 40, 0, 360, 48), ACCENT, "yellow"), (key, EDGE, "blue")]
    return strokes + [(path(250), ETCH, "indigo")], in_lamp


def walk(strokes, hidden, gap):
    out = []
    for line, kind, color in strokes:
        step = gap * (1.75 if kind == ETCH else 1)
        carry = step / 2
        for (ax, ay), (bx, by) in zip(line, line[1:]):
            length = math.hypot(bx - ax, by - ay)
            while carry <= length:
                x, y = ax + (bx - ax) * carry / length, ay + (by - ay) * carry / length
                if kind != ETCH or not hidden(x, y):
                    out.append((x * k, y * k, kind, color))
                carry += step
            carry -= length
    return out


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


def points(name):
    """Les N points du logo, à intervalles réguliers le long de ses traits, dans l'ordre où le site les attend."""
    strokes, hidden = {"qufla": qufla, "ronde": ronde}[name]()
    low, high = 0.5, 60
    for _ in range(40):
        gap = (low + high) / 2
        low, high = (gap, high) if len(walk(strokes, hidden, gap)) >= N else (low, gap)
    found = walk(strokes, hidden, low)
    extra = len(found) - N
    drop = {int((i + 0.5) * len(found) / extra) for i in range(extra)} if extra else set()
    found = [(*q, round(i / N * 255)) for i, q in enumerate(q for i, q in enumerate(found) if i not in drop)]
    assert len(found) == N, len(found)
    found.sort(key=lambda q: hilbert(q[0], q[1]))
    return struct.pack("<f", low * k) + b"".join(struct.pack("<hhBB", round(x * 20), round(y * 20), kind | (tint(color) << 2), min(255, rank)) for x, y, kind, color, rank in found)


if __name__ == "__main__":
    name, drawing = sys.argv[1:]
    picture(name, pathlib.Path(drawing).read_text())
    (here / f"public/objects/{name}.bin").write_bytes(points(name))
    print(f"{name} : {N} points,", *(f"{(here / f'public/objects/{name}-{m}.webp').stat().st_size // 1024} Ko" for m in ("light", "dark")))
