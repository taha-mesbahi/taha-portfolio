/*
  Physique du badge : deux sangles souples, une attache et une carte rigide.
  Chaque point retient sa position précédente (intégration de Verlet), puis les longueurs sont corrigées à chaque pas.
  Une sangle tire mais ne pousse pas : elle se détend quand on soulève la carte.
*/
const STEP = 1 / 120, TURNS = 16, G = 2500, SEGMENTS = 9;

export function createLanyard() {
  let nodes = [], links = [], left = [], right = [], J, C, D, E, box = null, held = null, quiet = 0, rest = null, fall = null, top = 0;
  const node = (x, y, inv, drag) => { const n = { x, y, px: x, py: y, inv, drag }; nodes.push(n); return n; };
  const link = (a, b, slack) => links.push({ a, b, len: Math.hypot(a.x - b.x, a.y - b.y), slack });

  /** Pose tout à l'équilibre. cx : axe, spread : écart des sangles en haut, hook : hauteur de l'attache, w × h : carte sous l'attache. */
  function build({ cx, spread, top: high, hook, clip, w, h }) {
    top = high; fall = null; nodes = []; links = []; left = []; right = []; held = null; box = { w, h };
    J = node(cx, hook - clip, 0.7, 0.992); C = node(cx, hook, 0.2, 0.994); D = node(cx - w / 2, hook + h, 0.2, 0.994); E = node(cx + w / 2, hook + h, 0.2, 0.994);
    for (const [side, strap] of [[-1, left], [1, right]]) {
      for (let i = 0; i < SEGMENTS; i++) { const k = i / SEGMENTS; strap.push(node(cx + side * spread * (1 - k), top + (hook - clip - top) * k, i ? 1 : 0, 0.985)); }
      strap.push(J); for (let i = 0; i < SEGMENTS; i++) link(strap[i], strap[i + 1], true);
    }
    link(J, C); link(C, D); link(C, E); link(D, E);
    rest = nodes.map((n) => [n.x, n.y]); quiet = 0;
  }
  /** Remonte le tout hors de l'écran, un peu de travers. Les attaches du haut tombent avec la carte, puis s'arrêtent : elle se balance. */
  function lift(by, tilt = 0.2) {
    const s = Math.sin(tilt), c = Math.cos(tilt), { x, y } = J;
    for (const n of [C, D, E]) { const dx = n.x - x, dy = n.y - y; n.x = x + dx * c - dy * s; n.y = y + dx * s + dy * c; }
    for (const n of nodes) { n.y -= by; n.px = n.x; n.py = n.y; }
    fall = { off: -by, v: 0 }; quiet = 0;
  }
  const settle = () => { fall = null; nodes.forEach((n, i) => { [n.x, n.y] = rest[i]; n.px = n.x; n.py = n.y; }); };

  // Poids des trois points de la carte pour un point (u, v) : u de -0,5 à 0,5 en largeur, v de 0 à 1 en hauteur
  const weights = (u, v) => [1 - v, v / 2 - u, v / 2 + u];
  const local = (x, y) => { const a = angle(), dx = x - C.x, dy = y - C.y, s = Math.sin(a), c = Math.cos(a); return [(dx * c + dy * s) / box.w, (-dx * s + dy * c) / box.h]; };
  const grab = (x, y) => { const [u, v] = local(x, y); held = { w: weights(Math.max(-0.5, Math.min(0.5, u)), Math.max(0.05, Math.min(1, v))), x, y }; quiet = 0; };
  const move = (x, y) => { if (held) { held.x = x; held.y = y; quiet = 0; } };
  const drop = () => { held = null; quiet = 0; };
  /** Petite poussée, en pixels par pas, appliquée au point touché. */
  const push = (x, y, vx, vy) => { const w = weights(...local(x, y)); [C, D, E].forEach((n, i) => { const k = Math.max(0, Math.min(1, w[i])); n.px -= vx * k; n.py -= vy * k; }); quiet = 0; };

  function correct({ a, b, len, slack }) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6; if (slack && d <= len) return;
    const total = a.inv + b.inv; if (!total) return; const k = (d - len) / d / total;
    a.x += dx * k * a.inv; a.y += dy * k * a.inv; b.x -= dx * k * b.inv; b.y -= dy * k * b.inv;
  }
  function pull() {
    const body = [C, D, E], { w } = held, x = body.reduce((s, n, i) => s + n.x * w[i], 0), y = body.reduce((s, n, i) => s + n.y * w[i], 0), sum = w.reduce((s, v) => s + v * v, 0);
    const ex = held.x - x, ey = held.y - y, far = Math.hypot(ex, ey), k = (0.16 * Math.min(1, 60 / (far || 1))) / sum;
    body.forEach((n, i) => { n.x += ex * k * w[i]; n.y += ey * k * w[i]; });
  }
  let left_over = 0;
  /** Avance du temps écoulé (en secondes). Retourne faux quand tout est immobile. */
  function advance(dt) {
    left_over = Math.min(left_over + dt, 0.1);
    while (left_over >= STEP) {
      left_over -= STEP; let moved = 0;
      if (fall) { fall.v += G * STEP; fall.off = Math.min(0, fall.off + fall.v * STEP); for (const strap of [left, right]) strap[0].y = strap[0].py = top + fall.off; if (!fall.off) fall = null; }
      for (const n of nodes) { if (!n.inv) continue; const vx = (n.x - n.px) * n.drag, vy = (n.y - n.py) * n.drag; n.px = n.x; n.py = n.y; n.x += vx; n.y += vy + G * STEP * STEP; }
      for (const n of [D, E]) { const sx = (n.x - n.px) - (C.x - C.px); n.px += sx * 0.006; }
      for (let i = 0; i < TURNS; i++) { if (held) pull(); for (const l of links) correct(l); }
      for (const n of [C, D, E]) moved = Math.max(moved, Math.abs(n.x - n.px) + Math.abs(n.y - n.py));
      quiet = moved < 0.012 && !held && !fall ? quiet + 1 : 0;
    }
    return quiet < 90;
  }
  function angle() { return Math.atan2(C.x - (D.x + E.x) / 2, (D.y + E.y) / 2 - C.y); }
  const state = () => ({ x: C.x, y: C.y, angle: angle(), jx: J.x, jy: J.y, clip: Math.atan2(J.x - C.x, C.y - J.y), vx: (D.x + E.x - D.px - E.px) / 2, left, right });
  return { build, lift, settle, grab, move, drop, push, advance, state, wake: () => { quiet = 0; } };
}
