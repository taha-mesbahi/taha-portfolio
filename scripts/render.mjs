/*
  Petit moteur de rendu isométrique, sans dépendance.
  Il pose des points sur les arêtes visibles, et peint le même objet plein : matières, lumière, occlusion et ombre portée.

  Principes repris du guide « isometric-technical-drawing » de Smintfy (MIT) : tout est calculé depuis des coordonnées du monde.
  Axes : x vers le bas à droite, y vers le bas à gauche, z vers le haut. On voit le dessus, la face +y et la face +x.
*/
export const N = 1500, EDGE = 0, ETCH = 1, ACCENT = 2, TAU = Math.PI * 2;
export const HALF = 650; // le rendu couvre ±650 unités autour du centre : l’objet en occupe ±500 au plus, l’ombre déborde

/** Matières : [mode clair, mode sombre]. L'ordre sert d'identifiant de couleur aux points. */
export const MATERIALS = {
  white: ['#e6e9ef', '#5b5d64'], silver: ['#c3c8d1', '#7d8088'], dark: ['#4a4d55', '#2f3136'], screen: ['#1b1e27', '#0f1116'], paper: ['#f7f8fb', '#eceef2'], glass: ['#a9d6ff', '#4f86b5'],
  blue: ['#2b87ff', '#2f86f6'], sky: ['#74c0ff', '#5fb0f5'], indigo: ['#5d5ce6', '#6463ea'], purple: ['#a855f0', '#ae62f2'], pink: ['#ff4f8b', '#fa5490'], red: ['#ff4b3e', '#f4493d'],
  orange: ['#ff9226', '#fb8f2a'], yellow: ['#ffcb2e', '#f8c42e'], green: ['#35c963', '#34c25f'], teal: ['#1fbfb3', '#23bdb1'], brown: ['#8a5436', '#8b5638'], bun: ['#eda653', '#e6a050'],
};
export const NAMES = Object.keys(MATERIALS);

const C = Math.cos(Math.PI / 6);
const project = ([x, y, z]) => [(x - y) * C, (x + y) / 2 - z];
const depthOf = ([x, y, z]) => x + y + z;
export const on = { x: (a) => ([u, v]) => [a, u, v], y: (a) => ([u, v]) => [u, a, v], z: (a) => ([u, v]) => [u, v, a] };
export const circle = (cu, cv, r, n = 40) => Array.from({ length: n }, (_, i) => [cu + r * Math.cos((i / n) * TAU), cv + r * Math.sin((i / n) * TAU)]);
export const rect = (u, v, w, h) => [[u, v], [u + w, v], [u + w, v + h], [u, v + h]];
export function rrect(u, v, w, h, r, n = 6) {
  const out = [];
  [[u + w - r, v + h - r, 0], [u + r, v + h - r, 90], [u + r, v + r, 180], [u + w - r, v + r, 270]].forEach(([a, b, s]) => { for (let i = 0; i <= n; i++) { const t = ((s + (90 * i) / n) * Math.PI) / 180; out.push([a + r * Math.cos(t), b + r * Math.sin(t)]); } });
  return out;
}
/** Barre aux bouts ronds entre deux points. */
export function capsule(u1, v1, u2, v2, r, r2 = r, n = 12) {
  const t = Math.atan2(v2 - v1, u2 - u1), arc = (u, v, q, s) => Array.from({ length: n + 1 }, (_, i) => { const a = t + s + (Math.PI * i) / n; return [u + q * Math.cos(a), v + q * Math.sin(a)]; });
  return [...arc(u2, v2, r2, -Math.PI / 2), ...arc(u1, v1, r, Math.PI / 2)];
}
/** Bande courbe entre deux rayons. */
export const band = (u, v, r1, r2, a, b, n = 30) => { const at = (r, i) => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [u + r * Math.cos(t), v + r * Math.sin(t)]; }; return [...Array.from({ length: n + 1 }, (_, i) => at(r2, i)), ...Array.from({ length: n + 1 }, (_, i) => at(r1, n - i))]; };

export class Scene {
  faces = []; strokes = []; marks = []; mat = 'white'; hot = 'orange';
  /** Matière des solides suivants, et couleur de l'accent. */
  m(mat, hot) { this.mat = mat; if (hot) this.hot = hot; return this; }
  tint(cls) { return cls === ACCENT ? this.hot : this.mat; }
  face(...contours) { this.faces.push({ c: contours, m: this.mat }); return this; }
  line(pts, cls = EDGE) { this.strokes.push([pts, cls, this.tint(cls)]); return this; }
  loop(pts, cls = EDGE) { return this.line([...pts, pts[0]], cls); }
  mark(p, cls) { this.marks.push([p, cls, this.tint(cls)]); return this; }
  /** Aplat de couleur posé sur une face. */
  tile(pts, mat, cls = ETCH) { const old = this.mat; this.mat = mat; this.face(pts); this.strokes.push([[...pts, pts[0]], cls, mat]); this.mat = old; return this; }
  /** Trait épais posé sur une face, `on` place le plan. */
  bar(f, u1, v1, u2, v2, w, mat) { return this.tile(capsule(u1, v1, u2, v2, w / 2, w / 2, 5).map(f), mat); }

  /** Extrude un contour 2D le long d'un axe. `smooth` : arrondi, seules les arêtes de silhouette sont tracées. */
  prism(pts, axis, a, b, { smooth = false, cls = EDGE, hole = null } = {}) {
    const old = this.mat; this.mat = this.tint(cls);
    const A = pts.map(on[axis](a)), B = pts.map(on[axis](b)), n = pts.length, HA = hole?.map(on[axis](a)), HB = hole?.map(on[axis](b));
    this.face(A, ...(HA ? [HA] : [])).face(B, ...(HB ? [HB] : []));
    const area = pts.reduce((t, p, i) => { const q = pts[(i + 1) % n]; return t + p[0] * q[1] - q[0] * p[1]; }, 0), side = [];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.face([A[i], A[j], B[j], B[i]]); side.push((pts[j][1] - pts[i][1] - (pts[j][0] - pts[i][0])) * area > 0); }
    for (let i = 0; i < n; i++) if (!smooth || side[i] !== side[(i + n - 1) % n]) this.line([A[i], B[i]]);
    this.loop(A).loop(B);
    if (hole) { this.loop(HA).loop(HB); hole.forEach((_, i) => { const j = (i + 1) % hole.length; this.face([HA[i], HA[j], HB[j], HB[i]]); }); }
    this.mat = old; return this;
  }
  box(x, y, z, w, d, h, cls = EDGE) { return this.prism(rect(x, y, w, d), 'z', z, z + h, { cls }); }
  slab(x, y, z, w, d, h, r, cls = EDGE) { return this.prism(rrect(x, y, w, d, r), 'z', z, z + h, { smooth: true, cls }); }
  cyl(axis, u, v, r, a, b, cls = EDGE, n = 40) { return this.prism(circle(u, v, r, n), axis, a, b, { smooth: true, cls }); }

  /** Solide de révolution autour de z. profile : [[rayon, z, arête marquée ?], …] */
  revolve(cx, cy, profile, cls = EDGE, n = 56) {
    const old = this.mat; this.mat = this.tint(cls);
    const P = profile.map(([r, z]) => circle(cx, cy, Math.max(r, 0.01), n).map(([x, y]) => [x, y, z])), front = [];
    for (let k = 0; k < P.length - 1; k++) {
      front.push([]);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n; this.face([P[k][i], P[k][j], P[k + 1][j], P[k + 1][i]]);
        const t = ((i + 0.5) / n) * TAU, dr = profile[k + 1][0] - profile[k][0], dz = profile[k + 1][1] - profile[k][1];
        front[k].push(dz * Math.cos(t) + dz * Math.sin(t) - dr > 0);
      }
    }
    this.face(P[0]).face(P[P.length - 1]);
    for (let k = 0; k < front.length; k++) for (let i = 0; i < n; i++) {
      if (front[k][i] !== front[k][(i + n - 1) % n]) this.line([P[k][i], P[k + 1][i]]);
      if (k && !profile[k][2] && front[k][i] !== front[k - 1][i]) this.line([P[k][i], P[k][(i + 1) % n]]);
    }
    profile.forEach((p, k) => { if (p[2]) this.loop(P[k]); });
    this.mat = old; return this;
  }

  bounds() {
    if (this.b) return this.b;
    const all = [...this.faces.flatMap((f) => f.c.flat()), ...this.strokes.flatMap((s) => s[0])], p = all.map(project), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    const min = (a) => a.reduce((m, v) => Math.min(m, v), Infinity), max = (a) => a.reduce((m, v) => Math.max(m, v), -Infinity);
    const x0 = min(xs), x1 = max(xs), y0 = min(ys), y1 = max(ys);
    return (this.b = { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, size: Math.max(x1 - x0, y1 - y0), ground: min(all.map((q) => q[2])) });
  }

  /** Remplit un tampon de profondeur. `map` projette un point du monde en [écran x, écran y, profondeur]. */
  raster(W, H, map, onFace) {
    const z = new Float32Array(W * H).fill(-1e9), id = onFace ? new Int32Array(W * H).fill(-1) : null;
    this.faces.forEach((f, fi) => {
      const scr = f.c.map((t) => t.map(map)), c = scr[0]; let a = 0, b = 0, d = 0;
      for (let i = 0; i < c.length; i++) { const p = c[i], q = c[(i + 1) % c.length]; a += (p[1] - q[1]) * (p[2] + q[2]); b += (p[2] - q[2]) * (p[0] + q[0]); d += (p[0] - q[0]) * (p[1] + q[1]); }
      const len = Math.hypot(a, b, d); if (!len || Math.abs(d) / len < 1e-4) return;
      const m = c.reduce((s, p) => [s[0] + p[0] / c.length, s[1] + p[1] / c.length, s[2] + p[2] / c.length], [0, 0, 0]), dx = -a / d, dy = -b / d; if (onFace) f.slope = [dx, dy];
      let y0 = Infinity, y1 = -Infinity; for (const p of c) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      for (let y = Math.max(0, Math.ceil(y0)); y <= Math.min(H - 1, Math.floor(y1)); y++) {
        const cuts = [];
        for (const t of scr) for (let i = 0; i < t.length; i++) { const p = t[i], q = t[(i + 1) % t.length]; if (p[1] <= y !== q[1] <= y) cuts.push(p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0])); }
        cuts.sort((u, v) => u - v);
        for (let i = 0; i + 1 < cuts.length; i += 2) for (let x = Math.max(0, Math.ceil(cuts[i] - 0.5)), end = Math.min(W - 1, Math.floor(cuts[i + 1] + 0.5)); x <= end; x++) {
          const v = m[2] + dx * (x - m[0]) + dy * (y - m[1]), k = y * W + x;
          if (v > z[k]) { z[k] = v; if (id) id[k] = fi; }
        }
      }
    });
    return { z, id };
  }

  /** Points visibles, répartis régulièrement sur les traits. */
  sample() {
    const { cx, cy, size } = this.bounds(), RES = 1100, k = RES / size, W = RES + 8, half = W / 2;
    const px = (p) => { const [a, b] = project(p); return [(a - cx) * k + half, (b - cy) * k + half, depthOf(p)]; };
    const { z } = this.raster(W, W, px), visible = (p) => { const [a, b, d] = px(p); return d >= z[Math.round(b) * W + Math.round(a)] - 0.008 * size; };
    const walk = (gap) => {
      const out = [];
      for (const [pts, cls, tint] of this.strokes) {
        const step = gap * (cls === ETCH ? 1.75 : 1); let carry = step / 2;
        for (let i = 0; i + 1 < pts.length; i++) {
          const a = pts[i], b = pts[i + 1], A = px(a), B = px(b), len = Math.hypot(B[0] - A[0], B[1] - A[1]);
          for (; carry <= len; carry += step) { const t = carry / len, p = a.map((v, j) => v + (b[j] - v) * t); if (visible(p)) out.push([...px(p).slice(0, 2), cls, tint]); }
          carry -= len;
        }
      }
      // Deux arêtes communes à deux solides ne doivent pas doubler les points
      const seen = new Map(), cell = gap * 0.55;
      return out.filter(([x, y, c]) => { const key = `${Math.round(x / cell)},${Math.round(y / cell)}`, had = seen.get(key); if (had !== undefined && had >= c) return false; seen.set(key, Math.max(had ?? 0, c)); return true; });
    };
    const marks = this.marks.map(([p, cls, tint]) => [...px(p).slice(0, 2), cls, tint]), want = N - marks.length;
    let lo = 0.5, hi = 60, pts = [];
    for (let i = 0; i < 26; i++) { const g = (lo + hi) / 2, w = walk(g); if (w.length >= want) { lo = g; pts = w; } else hi = g; }
    // Le surplus est retiré à intervalles réguliers, pour ne trouer aucun trait
    const extra = pts.length - want; if (extra > 0) { const every = pts.length / extra, drop = new Set(Array.from({ length: extra }, (_, i) => Math.floor((i + 0.5) * every))); pts = pts.filter((_, i) => !drop.has(i)); }
    return { gap: (lo / RES) * 1000, pts: [...pts, ...marks].map(([x, y, c, tint], i) => ({ x: ((x - half) / RES) * 1000, y: ((y - half) / RES) * 1000, c, tint, u: Math.round((i / N) * 255) })) };
  }

  /** Rendu plein, en deux modes. Retourne { light, dark } : pixels RGBA de côté `out`. */
  paint(out = 1100) {
    const SS = 2, W = out * SS, { cx, cy, size, ground } = this.bounds(), k = (W / (2 * HALF)) * (1000 / size), half = W / 2;
    const px = (p) => { const [a, b] = project(p); return [(a - cx) * k + half, (b - cy) * k + half, depthOf(p)]; };
    const { z, id } = this.raster(W, W, px, true);
    const world = (i, d) => { const sx = ((i % W) - half) / k + cx, sy = (((i / W) | 0) - half) / k + cy, bx = sy + sx / (2 * C), by = sy - sx / (2 * C), t = (d - bx - by) / 3; return [bx + t, by + t, t]; };

    // Lumière : au-dessus, un peu à gauche. Carte d'ombre vue depuis elle.
    const L = [-0.34, 0.16, 1], ll = Math.hypot(...L); L.forEach((v, i) => { L[i] = v / ll; });
    const U = [L[2], 0, -L[0]], ul = Math.hypot(...U); U.forEach((v, i) => { U[i] = v / ul; });
    const V = [L[1] * U[2] - L[2] * U[1], L[2] * U[0] - L[0] * U[2], L[0] * U[1] - L[1] * U[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const M = 1400, pts = this.faces.flatMap((f) => f.c.flat()); let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const p of pts) { const u = dot(p, U), v = dot(p, V); u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const ms = (M - 40) / Math.max(u1 - u0, v1 - v0), lm = (p) => [(dot(p, U) - u0) * ms + 20, (dot(p, V) - v0) * ms + 20, dot(p, L)], S = this.raster(M, M, lm).z;
    const bias = size * 0.006, soft = Math.max(1, Math.round(ms * size * 0.011));
    const lit = (p, spread = 1) => { const [a, b, d] = lm(p); let s = 0; const r = soft * spread; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const x = Math.round(a + (i * r) / 2), y = Math.round(b + (j * r) / 2); s += x < 0 || y < 0 || x >= M || y >= M || S[y * M + x] < d + bias ? 1 : 0; } return s / 25; };

    // Lumière propre à chaque face
    const info = this.faces.map((f) => {
      const c = f.c[0]; let n = [0, 0, 0];
      for (let i = 0; i < c.length; i++) { const p = c[i], q = c[(i + 1) % c.length]; n[0] += (p[1] - q[1]) * (p[2] + q[2]); n[1] += (p[2] - q[2]) * (p[0] + q[0]); n[2] += (p[0] - q[0]) * (p[1] + q[1]); }
      const len = Math.hypot(...n) || 1, s = n[0] + n[1] + n[2] < 0 ? -1 : 1; n = n.map((v) => (v * s) / len);
      return { amb: 0.67 + 0.09 * Math.max(0, n[2]) + 0.2 * Math.max(0, n[1]), dif: 0.32 * Math.max(0, dot(n, L)), rgb: MATERIALS[f.m].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))) };
    });

    const res = [new Float32Array(out * out * 4), new Float32Array(out * out * 4)], ring = Array.from({ length: 14 }, (_, i) => { const t = i * 2.4, r = Math.sqrt((i + 0.5) / 14); return [Math.cos(t) * r, Math.sin(t) * r]; });
    const reach = size * 0.05 * k, near = size * 0.012, far = size * 0.22;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, f = id[i], o = (((y / SS) | 0) * out + ((x / SS) | 0)) * 4; if (f < 0) continue;
      let occ = 0; const slope = this.faces[f].slope, turn = ((x * 7 + y * 13) % 16) / 16 * TAU, ct = Math.cos(turn), st = Math.sin(turn);
      if (!((x | y) & 1)) { for (const [a, b] of ring) { const X = (x + (a * ct - b * st) * reach) | 0, Y = (y + (a * st + b * ct) * reach) | 0; if (X >= 0 && Y >= 0 && X < W && Y < W) { const e = z[Y * W + X] - z[i] - slope[0] * (X - x) - slope[1] * (Y - y); if (e > near && e < far) occ += 1; } } res[0].ao ??= new Float32Array(out * out); res[0].ao[o / 4] = occ / 14; }
      const { amb, dif, rgb } = info[f], s = dif > 0 ? lit(world(i, z[i])) : 0;
      for (let t = 0; t < 2; t++) { const q = Math.min(1.06, amb + dif * s); for (let c = 0; c < 3; c++) res[t][o + c] += rgb[t][c] * q; res[t][o + 3] += 1; }
    }
    // Occlusion lissée, puis ombre au sol
    const blur = (src, r) => { const tmp = new Float32Array(src.length), dst = new Float32Array(src.length); for (const [a, b, sx, sy] of [[src, tmp, 1, 0], [tmp, dst, 0, 1]]) for (let y = 0; y < out; y++) { for (let x = 0; x < out; x++) { let s = 0, n = 0; for (let j = -r; j <= r; j++) { const X = x + j * sx, Y = y + j * sy; if (X >= 0 && Y >= 0 && X < out && Y < out) { s += a[Y * out + X]; n++; } } b[y * out + x] = s / n; } } return dst; };
    const ao = blur(res[0].ao, 3), shade = new Float32Array(out * out);
    for (let y = 0; y < out; y++) for (let x = 0; x < out; x++) { const sx = (x * SS - half) / k + cx, sy = (y * SS - half) / k + cy, bx = sy + sx / (2 * C), by = sy - sx / (2 * C); shade[y * out + x] = 1 - lit([bx + ground, by + ground, ground], 2.2); }
    const soft1 = blur(blur(shade, 7), 7), soft2 = blur(blur(shade, 26), 26), max = SS * SS;
    return Object.fromEntries(['light', 'dark'].map((name, t) => {
      const buf = Buffer.alloc(out * out * 4), power = t ? 0.62 : 0.3;
      for (let i = 0; i < out * out; i++) {
        const a = res[t][i * 4 + 3] / max, X = i % out, Y = (i / out) | 0, edge = Math.min(1, Math.min(X, Y, out - 1 - X, out - 1 - Y) / (out * 0.075)), sh = Math.min(1, soft1[i] * 0.5 + soft2[i] * 0.7) * power * edge * edge * (3 - 2 * edge), dim = 1 - ao[i] * (t ? 0.75 : 0.62), A = a + sh * (1 - a);
        for (let c = 0; c < 3; c++) { const v = a ? (res[t][i * 4 + c] / res[t][i * 4 + 3]) * dim : 0, ground = t ? 0 : [18, 26, 48][c]; buf[i * 4 + c] = A ? Math.max(0, Math.min(255, (v * a + ground * sh * (1 - a)) / A)) : 0; }
        buf[i * 4 + 3] = Math.round(A * 255);
      }
      return [name, buf];
    }));
  }
}
