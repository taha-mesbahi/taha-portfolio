/*
  Dessine les objets du site en vraie 3D, les projette en isométrie, retire les lignes cachées,
  puis pose N points le long des traits visibles. Résultat : src/shapes.json
  Lancer : node scripts/shapes.mjs

  Principes repris du guide « isometric-technical-drawing » de Smintfy (MIT) :
  chaque point est calculé depuis des coordonnées du monde, l'accent ne marque que ce qui compte.
  Axes : x vers le bas à droite, y vers le bas à gauche, z vers le haut. On voit le dessus, la face +y et la face +x.
*/
import { writeFileSync } from 'node:fs';

export const N = 1500;
const C = Math.cos(Math.PI / 6), TAU = Math.PI * 2;
const EDGE = 0, ETCH = 1, ACCENT = 2;
const project = ([x, y, z]) => [(x - y) * C, (x + y) / 2 - z];
const depthOf = ([x, y, z]) => x + y + z;
const on = { x: (a) => ([u, v]) => [a, u, v], y: (a) => ([u, v]) => [u, a, v], z: (a) => ([u, v]) => [u, v, a] };

const circle = (cu, cv, r, n = 40) => Array.from({ length: n }, (_, i) => [cu + r * Math.cos((i / n) * TAU), cv + r * Math.sin((i / n) * TAU)]);
const rect = (u, v, w, h) => [[u, v], [u + w, v], [u + w, v + h], [u, v + h]];
function rrect(u, v, w, h, r, n = 6) {
  const out = [];
  [[u + w - r, v + h - r, 0], [u + r, v + h - r, 90], [u + r, v + r, 180], [u + w - r, v + r, 270]].forEach(([a, b, s]) => { for (let i = 0; i <= n; i++) { const t = ((s + (90 * i) / n) * Math.PI) / 180; out.push([a + r * Math.cos(t), b + r * Math.sin(t)]); } });
  return out;
}

class Scene {
  faces = []; strokes = []; marks = [];
  face(...contours) { this.faces.push(contours); return this; }
  line(pts, cls = EDGE) { this.strokes.push([pts, cls]); return this; }
  loop(pts, cls = EDGE) { return this.line([...pts, pts[0]], cls); }
  mark(p, cls) { this.marks.push([p, cls]); return this; }

  /** Extrude un contour 2D le long d'un axe. `smooth` : arrondi, seules les arêtes de silhouette sont tracées. */
  prism(pts, axis, a, b, { smooth = false, cls = EDGE, hole = null } = {}) {
    const A = pts.map(on[axis](a)), B = pts.map(on[axis](b)), n = pts.length;
    const HA = hole?.map(on[axis](a)), HB = hole?.map(on[axis](b));
    this.face(A, ...(HA ? [HA] : [])).face(B, ...(HB ? [HB] : []));
    const area = pts.reduce((t, p, i) => { const q = pts[(i + 1) % n]; return t + p[0] * q[1] - q[0] * p[1]; }, 0), side = [];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n; this.face([A[i], A[j], B[j], B[i]]);
      side.push((pts[j][1] - pts[i][1] - (pts[j][0] - pts[i][0])) * area > 0);
    }
    for (let i = 0; i < n; i++) if (!smooth || side[i] !== side[(i + n - 1) % n]) this.line([A[i], B[i]], cls);
    this.loop(A, cls).loop(B, cls);
    if (hole) { this.loop(HA, cls).loop(HB, cls); hole.forEach((_, i) => { const j = (i + 1) % hole.length; this.face([HA[i], HA[j], HB[j], HB[i]]); }); }
    return this;
  }
  box(x, y, z, w, d, h, cls = EDGE) { return this.prism(rect(x, y, w, d), 'z', z, z + h, { cls }); }
  slab(x, y, z, w, d, h, r, cls = EDGE) { return this.prism(rrect(x, y, w, d, r), 'z', z, z + h, { smooth: true, cls }); }
  cyl(axis, u, v, r, a, b, cls = EDGE, n = 40) { return this.prism(circle(u, v, r, n), axis, a, b, { smooth: true, cls }); }

  /** Solide de révolution autour de z. profile : [[rayon, z, arête marquée ?], …] */
  revolve(cx, cy, profile, cls = EDGE, n = 48) {
    const P = profile.map(([r, z]) => circle(cx, cy, Math.max(r, 0.01), n).map(([x, y]) => [x, y, z]));
    const front = [];
    for (let k = 0; k < P.length - 1; k++) {
      front.push([]);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n; this.face([P[k][i], P[k][j], P[k + 1][j], P[k + 1][i]]);
        const t = ((i + 0.5) / n) * TAU, dr = profile[k + 1][0] - profile[k][0], dz = profile[k + 1][1] - profile[k][1];
        front[k].push(dz * Math.cos(t) + dz * Math.sin(t) - dr > 0);
      }
    }
    this.face(P[P.length - 1]);
    for (let k = 0; k < front.length; k++) for (let i = 0; i < n; i++) {
      if (front[k][i] !== front[k][(i + n - 1) % n]) this.line([P[k][i], P[k + 1][i]], cls);
      if (k && !profile[k][2] && front[k][i] !== front[k - 1][i]) this.line([P[k][i], P[k][(i + 1) % n]], cls);
    }
    profile.forEach((p, k) => { if (p[2]) this.loop(P[k], cls); });
    return this;
  }

  /** Points visibles, répartis régulièrement sur les traits. */
  sample() {
    const all = [...this.faces.flat(2), ...this.strokes.flatMap((s) => s[0])].map(project);
    const x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0])), y0 = Math.min(...all.map((p) => p[1])), y1 = Math.max(...all.map((p) => p[1]));
    const size = Math.max(x1 - x0, y1 - y0), RES = 1100, k = RES / size, W = Math.ceil((x1 - x0) * k) + 4, H = Math.ceil((y1 - y0) * k) + 4;
    const px = (p) => { const [a, b] = project(p); return [(a - x0) * k + 2, (b - y0) * k + 2]; };
    const z = new Float32Array(W * H).fill(-1e9);
    for (const contours of this.faces) {
      const c = contours[0]; let nrm = [0, 0, 0];
      for (let i = 0; i < c.length; i++) { const p = c[i], q = c[(i + 1) % c.length]; nrm[0] += (p[1] - q[1]) * (p[2] + q[2]); nrm[1] += (p[2] - q[2]) * (p[0] + q[0]); nrm[2] += (p[0] - q[0]) * (p[1] + q[1]); }
      const dot = nrm[0] + nrm[1] + nrm[2], len = Math.hypot(...nrm); if (!len || Math.abs(dot) / len < 1e-3) continue;
      const plane = nrm[0] * c[0][0] + nrm[1] * c[0][1] + nrm[2] * c[0][2], scr = contours.map((t) => t.map(px));
      const ys = scr[0].map((p) => p[1]);
      for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(H - 1, Math.ceil(Math.max(...ys))); y++) {
        const cuts = [];
        for (const t of scr) for (let i = 0; i < t.length; i++) { const p = t[i], q = t[(i + 1) % t.length]; if (p[1] <= y !== q[1] <= y) cuts.push(p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0])); }
        cuts.sort((a, b) => a - b);
        for (let i = 0; i + 1 < cuts.length; i += 2) for (let x = Math.max(0, Math.ceil(cuts[i])); x <= Math.min(W - 1, Math.floor(cuts[i + 1])); x++) {
          const sx = (x - 2) / k + x0, sy = (y - 2) / k + y0, bx = sy + sx / (2 * C), by = sy - sx / (2 * C);
          const depth = bx + by + 3 * ((plane - nrm[0] * bx - nrm[1] * by) / dot);
          if (depth > z[y * W + x]) z[y * W + x] = depth;
        }
      }
    }
    const visible = (p) => { const [a, b] = px(p), i = Math.round(b) * W + Math.round(a); return depthOf(p) >= z[i] - 1.6; };
    const walk = (gap) => {
      const out = [];
      for (const [pts, cls] of this.strokes) {
        const step = gap * (cls === ETCH ? 1.75 : 1); let carry = step / 2;
        for (let i = 0; i + 1 < pts.length; i++) {
          const a = pts[i], b = pts[i + 1], A = px(a), B = px(b), len = Math.hypot(B[0] - A[0], B[1] - A[1]);
          for (; carry <= len; carry += step) { const t = carry / len, p = a.map((v, j) => v + (b[j] - v) * t); if (visible(p)) out.push([...px(p), cls]); }
          carry -= len;
        }
      }
      // Deux arêtes communes à deux solides ne doivent pas doubler les points
      const seen = new Map(), cell = gap * 0.55;
      return out.filter(([x, y, c]) => { const key = `${Math.round(x / cell)},${Math.round(y / cell)}`, had = seen.get(key); if (had !== undefined && had >= c) return false; seen.set(key, Math.max(had ?? 0, c)); return true; });
    };
    const marks = this.marks.map(([p, cls]) => [...px(p), cls]), want = N - marks.length;
    let lo = 1, hi = 60, pts = [];
    for (let i = 0; i < 26; i++) { const g = (lo + hi) / 2, w = walk(g); if (w.length >= want) { lo = g; pts = w; } else hi = g; }
    // Le surplus est retiré à intervalles réguliers, pour ne trouer aucun trait
    const extra = pts.length - want; if (extra > 0) { const every = pts.length / extra, drop = new Set(Array.from({ length: extra }, (_, i) => Math.floor((i + 0.5) * every))); pts = pts.filter((_, i) => !drop.has(i)); }
    const every = [...pts, ...marks].map(([x, y, c], i) => ({ x: ((x - W / 2) / RES) * 1000, y: ((y - H / 2) / RES) * 1000, c, u: Math.round((i / N) * 255) }));
    return { gap: (lo / RES) * 1000, pts: every };
  }
}

// ---------- Objets ----------

const objects = {
  /** Caisse : écran tactile, tiroir et ticket qui sort de l'imprimante. */
  register() {
    const s = new Scene();
    s.slab(0, 0, 0, 130, 104, 28, 5);
    const f = on.y(104.3);
    s.loop(rect(8, 5, 114, 18).map(f), ETCH).line([[50, 14], [80, 14]].map(f), ETCH).loop(circle(100, 14, 3.4, 16).map(f), ETCH);
    s.box(52, 26, 28, 26, 24, 34);
    const lo = [76, 40], hi = [34, 128], th = [-9, -5];
    s.prism([lo, hi, [hi[0] + th[0], hi[1] + th[1]], [lo[0] + th[0], lo[1] + th[1]]], 'x', 4, 126);
    const g = (u, v) => [4 + u * 122, lo[0] + (hi[0] - lo[0]) * v + 0.5, lo[1] + (hi[1] - lo[1]) * v + 0.4], q = (u, v, w, h) => [g(u, v), g(u + w, v), g(u + w, v + h), g(u, v + h)];
    s.loop(q(0.05, 0.07, 0.9, 0.86));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) s.loop(q(0.09 + c * 0.17, 0.14 + r * 0.25, 0.14, 0.2), ETCH);
    for (let r = 0; r < 5; r++) s.line([g(0.64, 0.84 - r * 0.09), g(r % 2 ? 0.84 : 0.9, 0.84 - r * 0.09)], ETCH);
    s.loop(q(0.63, 0.13, 0.28, 0.17), ACCENT).line([g(0.68, 0.215), g(0.86, 0.215)], ACCENT);
    s.slab(152, 30, 0, 58, 70, 44, 6);
    s.loop(rect(159, 8, 44, 22).map(on.y(100.3)), ETCH).loop(circle(195, 36, 2.6, 12).map(on.y(100.3)), ETCH);
    const path = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [70 - 30 * t ** 2, 44 + 78 * t]; });
    for (let i = 0; i < 12; i++) s.face([[161, ...path[i]], [201, ...path[i]], [201, ...path[i + 1]], [161, ...path[i + 1]]]);
    s.line(path.map((p) => [161, ...p])).line(path.map((p) => [201, ...p])).line([[161, ...path[12]], [201, ...path[12]]]).line([[156, 71, 44.3], [206, 71, 44.3]]);
    [4, 6, 8, 10].forEach((i, n) => s.line([[167, path[i][0] + 0.8, path[i][1]], [n % 2 ? 186 : 195, path[i][0] + 0.8, path[i][1]]], ETCH));
    for (const i of [1.6, 2.4]) { const y = 70 - 30 * (i / 12) ** 2, z = 44 + 78 * (i / 12); s.line([[167, y + 0.8, z], [195, y + 0.8, z]], ACCENT); }
    return s;
  },

  /** Borne de commande, avec un burger et un gobelet. */
  kiosk() {
    const s = new Scene();
    s.slab(-8, -8, 0, 104, 74, 8, 12);
    s.slab(2, 10, 8, 84, 26, 176, 8);
    const f = on.y(36.3);
    s.loop(rrect(9, 62, 70, 114, 4, 3).map(f)).line([[16, 168], [54, 168]].map(f), ETCH).line([[16, 161], [40, 161]].map(f), ETCH);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { s.loop(rect(15 + c * 30, 87 + r * 35, 27, 31).map(f), ETCH); s.loop(circle(28.5 + c * 30, 105 + r * 35, 8, 16).map(f), ETCH).line([[20 + c * 30, 92 + r * 35], [37 + c * 30, 92 + r * 35]].map(f), ETCH); }
    s.loop(rrect(15, 67, 57, 14, 4, 3).map(f), ACCENT).line([[30, 74], [57, 74]].map(f), ACCENT);
    s.box(26, 36, 28, 36, 11, 26).loop(rect(32, 38, 24, 10).map(on.y(47.3)), ETCH);
    s.slab(104, -10, 0, 166, 142, 7, 14);
    const cx = 172, cy = 74;
    s.revolve(cx, cy, [[46, 7, 1], [51, 11], [51, 20], [49, 23, 1]]);
    s.revolve(cx, cy, [[52, 23, 1], [54, 26], [54, 34], [52, 37, 1]]);
    const sq = 56; s.prism([[cx - sq, cy - 8], [cx - 8, cy - sq], [cx + sq, cy + 8], [cx + 8, cy + sq]], 'z', 37, 40, { cls: ACCENT });
    const wave = (k, z) => Array.from({ length: 96 }, (_, i) => { const t = (i / 96) * TAU, q = 53 + 2.6 * Math.sin(t * 16); return [cx + q * k * Math.cos(t), cy + q * k * Math.sin(t), z + 1.6 * Math.sin(t * 16 + 1.2)]; });
    s.revolve(cx, cy, [[51, 40], [51, 47], [48, 48]]).loop(wave(1.02, 44));
    s.revolve(cx, cy, [[50, 49, 1], [53, 55], [52, 65], [47, 76], [38, 85], [26, 91], [13, 94], [0, 95]]);
    [[0, 4, 95], [16, 12, 92.6], [-14, 18, 92], [22, -14, 90.6], [-20, -8, 92], [4, 32, 87.6], [33, 8, 86.6], [-4, -20, 92.4], [24, 28, 84], [-30, 14, 87.4]].forEach(([a, b, z]) => s.line([[cx + a - 3, cy + b + 1.6, z + 1.2], [cx + a + 3, cy + b - 1.6, z + 1.2]], ETCH));
    s.revolve(246, 22, [[13, 7, 1], [18, 68, 1], [20, 68, 1], [20, 73, 1], [15, 76, 1]]).line([[246, 22, 76], [240, 18, 108], [250, 10, 116]]);
    return s;
  },

  /** Dépanneuse à plateau, voiture chargée, gyrophare allumé. */
  truck() {
    const s = new Scene(), Y = 60;
    s.box(-6, 6, 16, 204, 48, 8);
    s.prism([[158, 22], [222, 22], [222, 50], [212, 56], [200, 92], [158, 92]], 'y', 0, Y);
    const f = on.y(Y + 0.3);
    s.loop([[168, 58], [203, 58], [194, 85], [168, 85]].map(f)).line([[164, 26], [164, 88]].map(f), ETCH).line([[206, 26], [206, 54]].map(f), ETCH).line([[170, 48], [180, 48]].map(f), ETCH);
    const wind = (y, t) => [212 - 12 * t + 0.4, y, 56 + 36 * t];
    s.loop([wind(6, 0.12), wind(Y - 6, 0.12), wind(Y - 6, 0.86), wind(6, 0.86)]);
    const fr = on.x(222.3);
    s.loop(rect(6, 26, 12, 8).map(fr), ETCH).loop(rect(42, 26, 12, 8).map(fr), ETCH).line([[22, 32], [38, 32]].map(fr), ETCH).line([[22, 28], [38, 28]].map(fr), ETCH);
    s.box(170, 12, 92, 14, 36, 8, ACCENT);
    s.box(-16, 0, 26, 168, Y, 7);
    s.line([[-16, Y + 0.3, 29.5], [152, Y + 0.3, 29.5]], ETCH);
    const car = [[2, 42], [2, 58], [14, 63], [34, 84], [84, 84], [106, 64], [134, 59], [137, 42]];
    s.prism(car, 'y', 9, 51);
    const c = on.y(51.3);
    s.loop([[24, 65], [38, 80], [56, 80], [56, 65]].map(c), ETCH).loop([[60, 65], [60, 80], [82, 80], [98, 65]].map(c), ETCH).line([[58, 45], [58, 65]].map(c), ETCH).line([[64, 59], [71, 59]].map(c), ETCH);
    for (const x of [28, 110]) s.cyl('y', x, 43, 11, 40, 53).loop(circle(x, 43, 5, 18).map(on.y(53.3)), ETCH);
    for (const x of [16, 50, 188]) s.cyl('y', x, 16, 16, 46, Y + 3).loop(circle(x, 16, 8, 20).map(on.y(Y + 3.3)), ETCH).loop(circle(x, 16, 2.5, 10).map(on.y(Y + 3.3)), ETCH);
    return s;
  },

  /** Moteur électrique, arbre en accent. */
  motor() {
    const s = new Scene(), cy = 60, cz = 66, r = 46;
    for (const x of [34, 122]) s.box(x, 4, 0, 24, 112, 9);
    s.prism([[20, 9], [100, 9], [92, 34], [28, 34]], 'x', 38, 54).prism([[20, 9], [100, 9], [92, 34], [28, 34]], 'x', 126, 142);
    s.cyl('x', cy, cz, r + 3, 2, 22).cyl('x', cy, cz, r, 22, 158);
    for (let a = -28; a <= 118; a += 9) { const t = (a * Math.PI) / 180, y = cy + (r + 0.5) * Math.cos(t), z = cz + (r + 0.5) * Math.sin(t); s.line([[26, y, z], [154, y, z]], ETCH); }
    s.cyl('x', cy, cz, r + 4, 158, 172);
    const f = on.x(172.3);
    s.loop(circle(cy, cz, r - 5, 44).map(f), ETCH).loop(circle(cy, cz, 20, 30).map(f), ETCH);
    for (let i = 0; i < 6; i++) { const t = (i / 6) * TAU + 0.3; s.loop(circle(cy + (r - 1) * Math.cos(t), cz + (r - 1) * Math.sin(t), 2.6, 10).map(f), ETCH); s.line([[cy + 22 * Math.cos(t), cz + 22 * Math.sin(t)], [cy + (r - 9) * Math.cos(t), cz + (r - 9) * Math.sin(t)]].map(f), ETCH); }
    s.cyl('x', cy, cz, 13, 172, 180).cyl('x', cy, cz, 8.5, 180, 218, ACCENT);
    s.box(64, 38, 108, 52, 44, 26).loop(rect(69, 113, 42, 16).map(on.y(82.3)), ETCH);
    s.cyl('x', 60, 122, 6, 116, 126);
    return s;
  },

  /** Puce sur carte : 128 experts, 43 chargés. */
  chip() {
    const s = new Scene();
    s.slab(0, 0, 0, 220, 220, 8, 8);
    s.slab(52, 52, 8, 116, 116, 20, 5);
    for (let i = 0; i < 12; i++) {
      const t = 60 + i * 9.1, far = i % 3 === 0 ? 24 : i % 3 === 1 ? 34 : 14, bend = t + (i - 5.5) * 3.2;
      s.line([[t, 168, 12], [t, 174, 8.4], [bend, 184, 8.4], [bend, 220 - far + 12, 8.4]], ETCH).line([[168, t, 12], [174, t, 8.4], [184, bend, 8.4], [220 - far + 12, bend, 8.4]], ETCH);
      s.line([[t, 52, 8.4], [t, 44, 8.4], [bend, 34, 8.4], [bend, far - 6, 8.4]], ETCH).line([[52, t, 8.4], [44, t, 8.4], [34, bend, 8.4], [far - 6, bend, 8.4]], ETCH);
    }
    s.loop(rrect(64, 64, 92, 92, 3, 3).map(on.z(28.4)));
    for (const [x, y] of [[14, 14], [196, 16], [14, 196]]) s.box(x, y, 8, 12, 8, 7);
    s.cyl('z', 202, 202, 9, 8, 22);
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const on43 = new Set(Array.from({ length: 128 }, (_, i) => [rnd(), i]).sort((a, b) => a[0] - b[0]).slice(0, 43).map((p) => p[1]));
    for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) s.mark([70.5 + r * 5.27, 74 + c * 10.3, 28.6], on43.has(r * 8 + c) ? ACCENT : ETCH);
    return s;
  },

  /** Baie de disques et loupe : le moteur de recherche sur 10 To. */
  search() {
    const s = new Scene();
    s.slab(0, 0, 0, 128, 84, 196, 4);
    const f = on.y(84.3);
    for (let i = 0; i < 7; i++) {
      const z = 9 + i * 26.4; s.loop(rect(8, z, 112, 21).map(f), ETCH).line([[14, z + 6], [30, z + 6]].map(f), ETCH).loop(circle(110, z + 10.5, 2.4, 10).map(f), i === 4 ? ACCENT : ETCH);
      for (let v = 0; v < 7; v++) s.line([[46 + v * 7, z + 5], [46 + v * 7, z + 16]].map(f), ETCH);
    }
    for (let i = 0; i < 8; i++) s.line([[128.3, 18 + i * 7, 150], [128.3, 18 + i * 7, 180]], ETCH);
    const cx = 92, cz = 96, y = 128, g = on.y(y + 8.3);
    s.prism(circle(cx, cz, 48, 60), 'y', y, y + 8, { smooth: true, hole: circle(cx, cz, 40, 60) });
    const d = Math.SQRT1_2, p = (a, b) => [cx + (a - b) * d, cz - (a + b) * d];
    s.prism([p(48, -4), p(58, -4), p(58, -8), p(104, -8), p(108, -4), p(108, 4), p(104, 8), p(58, 8), p(58, 4), p(48, 4)], 'y', y, y + 8);
    s.line([[62, 108], [118, 108]].map(g), ACCENT).line([[62, 96], [106, 96]].map(g), ACCENT).line([[62, 84], [96, 84]].map(g), ACCENT);
    return s;
  },

  /** Commutateur réseau et ses câbles. */
  network() {
    const s = new Scene();
    for (const z of [0, 44]) {
      s.slab(0, 0, z, 214, 96, 34, 3);
      const f = on.y(96.3);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 10; c++) s.loop(rect(12 + c * 15.4, z + 5 + r * 13, 11, 9).map(f), ETCH);
      for (let c = 0; c < 2; c++) s.loop(rect(174 + c * 18, z + 8, 13, 16).map(f));
      s.line([[12, z + 31], [60, z + 31]].map(f), ACCENT);
      for (let i = 0; i < 7; i++) s.line([[214.3, 16 + i * 10, z + 9], [214.3, 16 + i * 10, z + 25]], ETCH);
    }
    const plug = (c, z0, c2, z1, sag) => { const a = 17.5 + c * 15.4, b = 17.5 + c2 * 15.4; s.line(Array.from({ length: 25 }, (_, i) => { const t = i / 24; const arc = Math.sin(t * Math.PI); return [a + (b - a) * t, 97 + arc ** 0.5 * sag * 0.45, z0 + (z1 - z0) * t - arc * sag]; }), c === 4 ? ACCENT : EDGE); };
    plug(0, 53, 2, 9, 26); plug(4, 53, 7, 9, 40); plug(8, 66, 9, 22, 30); plug(3, 66, 1, 22, 20);
    return s;
  },

  /** Conteneurs de fret. */
  container() {
    const s = new Scene();
    const one = (x, y, z, l, hot) => {
      s.box(x, y, z, l, 74, 78);
      for (let u = x + 8; u < x + l - 4; u += 8.5) s.line([[u, y + 74.3, z + 7], [u, y + 74.3, z + 71]], ETCH);
      s.line([[x, y + 74.3, z + 5], [x + l, y + 74.3, z + 5]]).line([[x, y + 74.3, z + 73], [x + l, y + 74.3, z + 73]]);
      const f = on.x(x + l + 0.3); s.line([[y + 37, z], [y + 37, z + 78]].map(f));
      for (const v of [12, 27, 47, 62]) s.line([[y + v, z + 6], [y + v, z + 72]].map(f), ETCH);
      s.loop(rect(y + 41, z + 32, 12, 9).map(f), hot ? ACCENT : ETCH);
    };
    one(0, 0, 0, 220, true); one(18, 0, 78, 132, false);
    return s;
  },

  /** Palette de cartons. */
  pallet() {
    const s = new Scene();
    for (const y of [0, 58, 116]) s.box(0, y, 0, 180, 14, 12);
    for (let i = 0; i < 6; i++) s.box(i * 31.5, 0, 12, 22.5, 130, 5);
    const carton = (x, y, z, w, d, h, cls = EDGE) => { s.box(x, y, z, w, d, h, cls); s.line([[x + w / 2, y + d + 0.3, z + h], [x + w / 2, y + d + 0.3, z + h * 0.66]], cls === EDGE ? ETCH : cls).line([[x + w / 2, y, z + h + 0.3], [x + w / 2, y + d, z + h + 0.3]], cls === EDGE ? ETCH : cls); };
    for (const [x, y] of [[2, 2], [62, 2], [122, 2], [2, 66], [62, 66], [122, 66]]) carton(x, y, 17, 56, 60, 46);
    for (const [x, y] of [[2, 2], [62, 2], [2, 66]]) carton(x, y, 63, 56, 60, 46);
    carton(62, 66, 63, 56, 60, 46, ACCENT);
    carton(26, 24, 109, 62, 62, 40);
    for (let i = 0; i < 8; i++) s.line([[130 + i * 4.6, 126.3, 24], [130 + i * 4.6, 126.3, 38]], i % 3 ? ETCH : EDGE);
    return s;
  },

  /** Portable ouvert sur un site. */
  laptop() {
    const s = new Scene();
    s.slab(0, 0, 0, 210, 140, 9, 8);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 12; c++) s.loop(rect(17 + c * 14.8, 22 + r * 11.5, 11.4, 8.4).map(on.z(9.3)), ETCH);
    s.loop(rrect(72, 90, 66, 40, 3, 3).map(on.z(9.3)), ETCH);
    const lo = [8, 9], hi = [-34, 138]; s.prism([lo, hi, [hi[0] - 6, hi[1] - 2], [lo[0] - 6, lo[1] - 2]], 'x', 0, 210);
    const g = (u, v) => [u * 210, lo[0] + (hi[0] - lo[0]) * v + 0.5, lo[1] + (hi[1] - lo[1]) * v + 0.3], q = (u, v, w, h) => [g(u, v), g(u + w, v), g(u + w, v + h), g(u, v + h)];
    s.loop(q(0.04, 0.07, 0.92, 0.86)).line([g(0.04, 0.82), g(0.96, 0.82)], ETCH);
    for (const u of [0.08, 0.11, 0.14]) s.loop(q(u, 0.86, 0.015, 0.025), ETCH);
    s.line([g(0.1, 0.7), g(0.44, 0.7)]).line([g(0.1, 0.63), g(0.36, 0.63)], ETCH).line([g(0.1, 0.57), g(0.4, 0.57)], ETCH).loop(q(0.1, 0.4, 0.16, 0.09), ACCENT).loop(q(0.54, 0.38, 0.36, 0.36), ETCH);
    for (let c = 0; c < 4; c++) s.loop(q(0.1 + c * 0.205, 0.13, 0.17, 0.18), ETCH);
    return s;
  },

  /** Ligne de conditionnement. */
  bottles() {
    const s = new Scene();
    s.slab(0, 18, 40, 236, 60, 12, 6);
    for (const x of [18, 108, 200]) s.box(x, 26, 0, 10, 44, 40);
    for (let x = 10; x < 234; x += 11) s.loop(circle(x, 46, 3.2, 10).map(on.y(78.3)), ETCH);
    [24, 70, 116, 162, 208].forEach((x, i) => {
      s.revolve(x, 48, [[15, 52, 1], [17, 56], [17, 92], [15, 102], [8, 110], [8, 116, 1]]).revolve(x, 48, [[9.5, 116, 1], [9.5, 126, 1], [0, 126]], i === 2 ? ACCENT : EDGE);
      const label = [-12, 0, 12, 24, 36, 48, 60, 72, 84, 96].map((a) => ((a + 3) * Math.PI) / 180);
      for (const z of [66, 86]) s.line(label.map((a) => [x + 17.4 * Math.cos(a), 48 + 17.4 * Math.sin(a), z]), ETCH);
    });
    return s;
  },

  /** Cadenas : sécurité. */
  lock() {
    const s = new Scene(), cx = 80;
    const arc = (r, from, to, n) => Array.from({ length: n + 1 }, (_, i) => { const t = from + ((to - from) * i) / n; return [cx + r * Math.cos(t), 150 + r * Math.sin(t)]; });
    s.prism([[cx + 52, 104], ...arc(52, 0, Math.PI, 30), [cx - 52, 104], [cx - 34, 104], ...arc(34, Math.PI, 0, 26), [cx + 34, 104]], 'y', 24, 42, { smooth: true });
    s.prism(rrect(0, 0, 160, 112, 14), 'y', 0, 66, { smooth: true });
    const f = on.y(66.3);
    s.loop(rrect(10, 10, 140, 92, 9).map(f), ETCH);
    s.loop(circle(cx, 64, 15, 30).map(f), ACCENT).loop([[cx - 6, 51], [cx - 9, 27], [cx + 9, 27], [cx + 6, 51]].map(f), ACCENT);
    for (const [u, v] of [[20, 20], [140, 20], [20, 92], [140, 92]]) s.loop(circle(u, v, 3, 10).map(f), ETCH);
    for (let i = 0; i < 6; i++) s.line([[160.3, 14 + i * 7.6, 22], [160.3, 14 + i * 7.6, 90]], ETCH);
    return s;
  },

  /** Base de données : trois disques et leurs échanges. */
  database() {
    const s = new Scene(), cx = 90, cy = 90;
    [0, 50, 100].forEach((z, k) => {
      s.revolve(cx, cy, [[70, z, 1], [70, z + 38, 1], [0, z + 38]]);
      const band = (a, b, h) => Array.from({ length: 25 }, (_, i) => { const t = ((a + ((b - a) * i) / 24) * Math.PI) / 180; return [cx + 70.4 * Math.cos(t), cy + 70.4 * Math.sin(t), z + h]; });
      s.line(band(-32, 122, 12), ETCH).line(band(-32, 122, 26), ETCH);
      for (const a of [8, 16, 24]) { const t = (a * Math.PI) / 180, c = cx + 70.4 * Math.cos(t), d = cy + 70.4 * Math.sin(t); s.line([[c, d, z + 16], [c, d, z + 22]], k === 1 ? ACCENT : EDGE); }
    });
    s.loop(circle(cx, cy, 52, 44).map(on.z(138.3)), ETCH).loop(circle(cx, cy, 30, 30).map(on.z(138.3)), ETCH);
    s.loop(circle(cx, cy, 70.4, 60).map(on.z(88.2)), ACCENT);
    [[206, 60, 0], [206, 128, 0]].forEach(([x, y, z], i) => { s.box(x, y, z, 34, 34, 34, i ? ACCENT : EDGE); s.line([[x, y + 17, 17], [cx + 71, y + 17, 17]], i ? ACCENT : ETCH); });
    return s;
  },

  /** Balance : droit et conformité. */
  scales() {
    const s = new Scene(), cx = 120, cy = 50;
    s.revolve(cx, cy, [[42, 0, 1], [42, 8, 1], [30, 12, 1], [30, 18, 1], [7, 26], [5, 34], [5, 176], [9, 180], [9, 190], [0, 194]]);
    const y = cy - 4, tilt = (x) => 184 + (x - cx) * 0.09;
    s.prism([[8, tilt(8) - 3], [232, tilt(232) - 3], [232, tilt(232) + 3], [8, tilt(8) + 3]], 'y', y, y + 8);
    s.cyl('y', cx, 184, 9, y - 3, y + 14, ACCENT, 24);
    for (const [x, hot] of [[14, false], [226, true]]) {
      const top = tilt(x) - 3, z = top - 92, cls = hot ? ACCENT : EDGE;
      s.revolve(x, cy, [[8, z - 12, 1], [24, z - 8], [34, z, 1]], cls);
      for (const a of [25, 145, 265]) { const t = (a * Math.PI) / 180; s.line([[x, cy, top], [x + 34 * Math.cos(t), cy + 34 * Math.sin(t), z]], ETCH); }
    }
    s.box(4, cy - 9, tilt(14) - 94, 20, 18, 16);
    return s;
  },

  /** Pièces et graphe des flux : enquête financière. */
  coins() {
    const s = new Scene();
    [[36, 116, 4], [96, 74, 7], [156, 32, 10]].forEach(([x, y, n], k) => {
      const H = 13.5, shift = (i) => ((i * 7) % 5) - 2;
      for (let i = 0; i < n; i++) s.revolve(x + shift(i), y - shift(i), [[32, i * H, i === 0 || shift(i) !== shift(i - 1)], [32, i * H + H, 1], [0, i * H + H]], k === 2 && i === n - 1 ? ACCENT : EDGE);
      const top = on.z(n * H + 0.3), cx = x + shift(n - 1), cy = y - shift(n - 1);
      s.loop(circle(cx, cy, 24, 34).map(top), k === 2 ? ACCENT : ETCH).loop(rrect(cx - 7, cy - 7, 14, 14, 3, 3).map(top), k === 2 ? ACCENT : ETCH);
    });
    s.slab(-12, -14, -8, 220, 178, 8, 12);
    return s;
  },

  /** Engrenages : qualité et gestion de projet. */
  gears() {
    const s = new Scene();
    const gear = (cx, cy, r, teeth, phase) => Array.from({ length: teeth }, (_, i) => [[-0.27, r - 9], [-0.17, r + 5], [0.17, r + 5], [0.27, r - 9]].map(([d, q]) => { const t = ((i + d) / teeth) * TAU + phase; return [cx + q * Math.cos(t), cy + q * Math.sin(t)]; })).flat();
    s.slab(-14, -14, 0, 262, 190, 8, 14);
    const put = (cx, cy, r, teeth, phase, h, hole, cls) => {
      s.prism(gear(cx, cy, r, teeth, phase), 'z', 8, 8 + h, { cls, hole: circle(cx, cy, hole, 30) });
      s.loop(circle(cx, cy, r - 17, 50).map(on.z(8.3 + h)), ETCH).cyl('z', cx, cy, hole - 5, 8, 8 + h + 16, cls, 28);
      for (let i = 0; i < 6; i++) { const t = (i / 6) * TAU; if (r > 60) s.loop(circle(cx + (r * 0.55) * Math.cos(t), cy + (r * 0.55) * Math.sin(t), 9, 18).map(on.z(8.3 + h)), ETCH); }
    };
    put(76, 86, 72, 18, 0, 24, 17, EDGE); put(184, 54, 40, 10, 0.02, 24, 13, ACCENT);
    return s;
  },

  /** Globe : langues et commerce international. */
  globe() {
    const s = new Scene(), c = [90, 90, 128], R = 78;
    s.revolve(90, 90, [[50, 0, 1], [50, 8, 1], [16, 14], [8, 24], [8, 52]]);
    s.revolve(90, 90, Array.from({ length: 33 }, (_, i) => { const t = -Math.PI / 2 + (i / 32) * Math.PI; return [R * Math.cos(t), c[2] + R * Math.sin(t)]; }), EDGE, 72);
    const p = (lat, lon, r = R + 0.6) => { const a = (lat * Math.PI) / 180, b = (lon * Math.PI) / 180; return [c[0] + r * Math.cos(a) * Math.cos(b), c[1] + r * Math.cos(a) * Math.sin(b), c[2] + r * Math.sin(a)]; };
    for (const lat of [-40, -20, 0, 20, 40, 60]) s.line(Array.from({ length: 73 }, (_, i) => p(lat, i * 5)), ETCH);
    for (let lon = 0; lon < 360; lon += 30) s.line(Array.from({ length: 33 }, (_, i) => p(-80 + i * 5, lon)), ETCH);
    const route = (a, b) => { s.line(Array.from({ length: 41 }, (_, i) => { const t = i / 40, q = p(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 1), v = q.map((x, k) => x - c[k]), l = Math.hypot(...v), h = R + 2 + Math.sin(t * Math.PI) * 26; return v.map((x, k) => c[k] + (x / l) * h); }), ACCENT); for (const e of [a, b]) for (const w of [2.5, 5]) s.loop(Array.from({ length: 14 }, (_, i) => p(e[0] + w * Math.cos((i / 14) * TAU), e[1] + (w * Math.sin((i / 14) * TAU)) / Math.cos((e[0] * Math.PI) / 180), R + 1)), ACCENT); };
    route([12, 100], [38, 22]); route([12, 100], [48, 128]);
    return s;
  },
};

// ---------- Export ----------

/** Rang sur une courbe de Hilbert : deux points voisins gardent des rangs voisins, donc les transitions restent lisibles. */
function hilbert(x, y) {
  let d = 0, px = Math.max(0, Math.min(255, Math.round((x + 520) / 4.08))), py = Math.max(0, Math.min(255, Math.round((y + 520) / 4.08)));
  for (let s = 128; s > 0; s >>= 1) { const rx = px & s ? 1 : 0, ry = py & s ? 1 : 0; d += s * s * ((3 * rx) ^ ry); if (!ry) { if (rx) { px = 255 - px; py = 255 - py; } [px, py] = [py, px]; } }
  return d;
}
const out = { n: N, shapes: {} };
for (const [name, make] of Object.entries(objects)) {
  const { gap, pts } = make().sample(); pts.sort((a, b) => hilbert(a.x, a.y) - hilbert(b.x, b.y));
  const buf = Buffer.alloc(N * 6);
  pts.forEach((p, i) => { buf.writeInt16LE(Math.round(p.x * 20), i * 6); buf.writeInt16LE(Math.round(p.y * 20), i * 6 + 2); buf[i * 6 + 4] = p.c; buf[i * 6 + 5] = p.u; });
  out.shapes[name] = { gap: +gap.toFixed(2), data: buf.toString('base64') };
  console.log(name.padEnd(10), pts.length, 'points, écart', gap.toFixed(1), ', accent', pts.filter((p) => p.c === 2).length);
}
writeFileSync(new URL('../src/shapes.json', import.meta.url), JSON.stringify(out));
