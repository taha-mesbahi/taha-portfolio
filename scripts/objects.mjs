/*
  Les objets du site. Lancer : node scripts/objects.mjs [nom…]
  Résultat dans public/objects : {nom}.bin (points), {nom}-light.webp et {nom}-dark.webp (objet plein).
  Les couleurs des points vont dans src/palette.json.
*/
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { ACCENT, EDGE, ETCH, MATERIALS, N, NAMES, Scene, TAU, band, capsule, circle, on, rect, rrect } from './render.mjs';

const FOOD = ['orange', 'yellow', 'red', 'green', 'pink', 'teal', 'purple', 'blue', 'sky'];
/** Repère (u, v) de 0 à 1 sur un écran incliné, extrudé le long de x. */
const tilted = (x0, w, lo, hi) => { const g = (u, v) => [x0 + u * w, lo[0] + (hi[0] - lo[0]) * v + 0.7, lo[1] + (hi[1] - lo[1]) * v + 0.4]; return { g, q: (u, v, a, b) => [g(u, v), g(u + a, v), g(u + a, v + b), g(u, v + b)] }; };

const objects = {
  /** Caisse : écran tactile, tiroir et ticket. */
  register() {
    const s = new Scene().m('white', 'green');
    s.slab(0, 0, 0, 130, 104, 28, 5); const f = on.y(104.4);
    s.tile(rrect(8, 5, 114, 18, 3, 3).map(f), 'silver').bar(on.y(104.8), 50, 14, 80, 14, 3, 'dark').tile(circle(104, 14, 3.4, 16).map(on.y(104.8)), 'dark');
    s.m('silver').box(52, 26, 28, 26, 24, 34);
    const lo = [76, 40], hi = [34, 128];
    s.m('dark').prism([lo, hi, [hi[0] - 9, hi[1] - 5], [lo[0] - 9, lo[1] - 5]], 'x', 4, 126);
    const { g, q } = tilted(4, 122, lo, hi); s.tile(q(0.045, 0.06, 0.91, 0.88), 'screen');
    const up = (p) => p.map(([x, y, z]) => [x, y + 0.6, z + 0.3]);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) s.tile(up(q(0.09 + c * 0.17, 0.14 + r * 0.25, 0.14, 0.2)), ['blue', 'orange', 'pink', 'yellow', 'purple', 'teal', 'red', 'sky', 'indigo'][r * 3 + c]);
    s.tile(up(q(0.61, 0.12, 0.31, 0.78)), 'paper'); s.m('dark');
    for (let r = 0; r < 5; r++) s.line([g(0.65, 0.84 - r * 0.09), g(r % 2 ? 0.82 : 0.88, 0.84 - r * 0.09)].map(([x, y, z]) => [x, y + 1.3, z + 0.7]), ETCH);
    s.tile(up(up(q(0.64, 0.15, 0.25, 0.17))), 'green', ACCENT);
    s.m('white').slab(152, 30, 0, 58, 70, 44, 6).tile(rrect(159, 8, 44, 22, 3, 3).map(on.y(100.4)), 'silver').tile(circle(195, 36, 2.6, 12).map(on.y(100.4)), 'green');
    s.tile(rect(156, 62, 50, 10).map(on.z(44.4)), 'dark');
    const path = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [68 - 30 * t ** 2, 44 + 78 * t]; }); s.m('paper');
    for (let i = 0; i < 12; i++) s.face([[161, ...path[i]], [201, ...path[i]], [201, ...path[i + 1]], [161, ...path[i + 1]]]);
    s.m('silver').line(path.map((p) => [161, ...p])).line(path.map((p) => [201, ...p])).line([[161, ...path[12]], [201, ...path[12]]]);
    s.m('dark'); for (const [i, w] of [[4, 195], [5.6, 186], [7.2, 195], [8.8, 186], [10.4, 190]]) { const y = 68 - 30 * (i / 12) ** 2 + 0.8, z = 44 + 78 * (i / 12); s.tile([[167, y, z], [w, y, z], [w, y - 0.6, z + 2.6], [167, y - 0.6, z + 2.6]], 'dark'); }
    const y = 68 - 30 * (2.2 / 12) ** 2 + 0.8, z = 44 + 78 * (2.2 / 12); s.tile([[167, y, z], [195, y, z], [195, y - 0.6, z + 6], [167, y - 0.6, z + 6]], 'green', ACCENT);
    return s;
  },

  /** Borne de commande, burger et gobelet. */
  kiosk() {
    const s = new Scene().m('silver', 'orange');
    s.slab(-8, -8, 0, 104, 74, 8, 12).m('white').slab(2, 10, 8, 84, 26, 176, 8);
    const f = on.y(36.4), h = on.y(36.8), k = on.y(37.2);
    s.tile(rrect(9, 62, 70, 114, 4, 3).map(f), 'screen').bar(h, 18, 168, 54, 168, 3.4, 'paper').bar(h, 18, 161, 38, 161, 2.6, 'silver');
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { const i = r * 2 + c; s.tile(rrect(15 + c * 30, 87 + r * 35, 27, 31, 3, 3).map(h), 'paper').tile(circle(28.5 + c * 30, 105 + r * 35, 8, 16).map(k), FOOD[i]).bar(k, 21 + c * 30, 92 + r * 35, 35 + c * 30, 92 + r * 35, 2.4, 'silver'); }
    s.tile(rrect(15, 67, 57, 14, 4, 3).map(h), 'orange', ACCENT).bar(k, 32, 74, 55, 74, 2.6, 'paper');
    s.m('dark').box(26, 36, 28, 36, 11, 26).tile(rect(31, 38, 26, 11).map(on.y(47.4)), 'green');
    s.m('red').slab(104, -10, 0, 166, 142, 7, 14); const cx = 172, cy = 74;
    s.m('bun').revolve(cx, cy, [[46, 7, 1], [51, 11], [51, 20], [49, 23, 1]]).m('brown').revolve(cx, cy, [[52, 23, 1], [54, 26], [54, 34], [52, 37, 1]]);
    const sq = 56; s.m('yellow').prism([[cx - sq, cy - 8], [cx - 8, cy - sq], [cx + sq, cy + 8], [cx + 8, cy + sq]], 'z', 37, 40);
    s.m('red').revolve(cx, cy, [[50, 40], [50, 44, 1]]);
    const wave = (z, q0) => Array.from({ length: 96 }, (_, i) => { const t = (i / 96) * TAU, q = q0 + 2.8 * Math.sin(t * 16); return [cx + q * Math.cos(t), cy + q * Math.sin(t), z + 1.6 * Math.sin(t * 16 + 1.2)]; }), w1 = wave(45, 55), w2 = wave(49, 50);
    s.m('green'); w1.forEach((_, i) => { const j = (i + 1) % 96; s.face([w1[i], w1[j], w2[j], w2[i]]); }); s.loop(w1);
    s.m('bun').revolve(cx, cy, [[50, 49, 1], [53, 55], [52, 65], [47, 76], [38, 85], [26, 91], [13, 94], [0, 95]]);
    [[0, 4, 95], [16, 12, 92.6], [-14, 18, 92], [22, -14, 90.6], [-20, -8, 92], [4, 32, 87.6], [33, 8, 86.6], [-4, -20, 92.4], [24, 28, 84], [-30, 14, 87.4]].forEach(([a, b, z]) => s.tile([[cx + a - 3, cy + b + 1, z + 1.4], [cx + a, cy + b + 2.6, z + 1.2], [cx + a + 3, cy + b - 1, z + 1.4], [cx + a, cy + b - 2.6, z + 1.8]], 'paper'));
    s.m('blue').revolve(246, 22, [[13, 7, 1], [18, 68, 1]]).m('paper').revolve(246, 22, [[20, 68, 1], [20, 73, 1], [15, 76, 1]]).m('red').cyl('z', 246, 22, 2.4, 76, 112, EDGE, 10);
    return s;
  },

  /** Dépanneuse à plateau, voiture chargée. */
  truck() {
    const s = new Scene().m('dark', 'yellow'), Y = 60;
    s.box(-6, 6, 16, 204, 48, 8).m('orange').prism([[158, 22], [222, 22], [222, 50], [212, 56], [200, 92], [158, 92]], 'y', 0, Y);
    const f = on.y(Y + 0.5), fr = on.x(222.5);
    s.tile([[168, 58], [203, 58], [194, 85], [168, 85]].map(f), 'glass').line([[164, 26], [164, 88]].map(f), ETCH).line([[206, 26], [206, 54]].map(f), ETCH).bar(f, 170, 49, 179, 49, 2.6, 'dark');
    const wind = (y, t) => [212 - 12 * t + 0.6, y, 56 + 36 * t + 0.3]; s.tile([wind(6, 0.12), wind(Y - 6, 0.12), wind(Y - 6, 0.86), wind(6, 0.86)], 'glass');
    s.tile(rrect(5, 27, 12, 9, 2, 2).map(fr), 'paper').tile(rrect(43, 27, 12, 9, 2, 2).map(fr), 'paper').tile(rrect(20, 26, 20, 10, 2, 2).map(fr), 'dark');
    s.m('yellow').box(170, 12, 92, 14, 36, 8, ACCENT).m('silver').box(-16, 0, 26, 168, Y, 7).line([[-16, Y + 0.3, 29.5], [152, Y + 0.3, 29.5]], ETCH);
    s.m('blue').prism([[2, 42], [2, 58], [14, 63], [34, 84], [84, 84], [106, 64], [134, 59], [137, 42]], 'y', 9, 51); const c = on.y(51.5);
    s.tile([[24, 65], [38, 80], [56, 80], [56, 65]].map(c), 'glass').tile([[60, 65], [60, 80], [82, 80], [98, 65]].map(c), 'glass').line([[58, 45], [58, 65]].map(c), ETCH).bar(c, 64, 59, 71, 59, 2, 'dark');
    s.tile([[85.5, 13, 83.4], [85.5, 47, 83.4], [104.5, 47, 66], [104.5, 13, 66]], 'glass');
    for (const x of [28, 110]) s.m('dark').cyl('y', x, 43, 11, 40, 53).tile(circle(x, 43, 5, 18).map(on.y(53.5)), 'silver');
    for (const x of [16, 50, 188]) s.m('dark').cyl('y', x, 16, 16, 46, Y + 3).tile(circle(x, 16, 8.5, 22).map(on.y(Y + 3.5)), 'silver').tile(circle(x, 16, 2.5, 10).map(on.y(Y + 4)), 'dark');
    return s;
  },

  /** Moteur électrique. */
  motor() {
    const s = new Scene().m('dark', 'orange'), cy = 60, cz = 66, r = 46;
    for (const x of [34, 122]) s.box(x, 4, 0, 24, 112, 9);
    s.prism([[20, 9], [100, 9], [92, 34], [28, 34]], 'x', 38, 54).prism([[20, 9], [100, 9], [92, 34], [28, 34]], 'x', 126, 142);
    s.m('silver').cyl('x', cy, cz, r + 3, 2, 22, EDGE, 60).m('teal').cyl('x', cy, cz, r - 3, 22, 158, EDGE, 60);
    for (let a = -30; a <= 120; a += 10) { const t = (a * Math.PI) / 180, q = 0.028, at = (d, R) => [cy + R * Math.cos(t + d), cz + R * Math.sin(t + d)]; s.prism([at(-q, r - 4), at(-q, r + 1.5), at(q, r + 1.5), at(q, r - 4)], 'x', 24, 156, { smooth: true }); }
    s.m('silver').cyl('x', cy, cz, r + 4, 158, 172, EDGE, 60); const f = on.x(172.5);
    s.tile(circle(cy, cz, r - 5, 50).map(f), 'white').loop(circle(cy, cz, 20, 30).map(on.x(173)), ETCH);
    for (let i = 0; i < 6; i++) { const t = (i / 6) * TAU + 0.3; s.tile(circle(cy + (r - 0.5) * Math.cos(t), cz + (r - 0.5) * Math.sin(t), 2.6, 10).map(f), 'dark'); s.bar(on.x(173), cy + 25 * Math.cos(t), cz + 25 * Math.sin(t), cy + (r - 11) * Math.cos(t), cz + (r - 11) * Math.sin(t), 4, 'dark'); }
    s.m('dark').cyl('x', cy, cz, 13, 172, 180).m('orange').cyl('x', cy, cz, 8.5, 180, 218, ACCENT);
    s.m('orange').box(64, 38, 108, 52, 44, 26).tile(rrect(69, 113, 42, 16, 2, 2).map(on.y(82.5)), 'paper').bar(on.y(83), 74, 124, 100, 124, 2.4, 'dark').bar(on.y(83), 74, 118, 90, 118, 2.4, 'dark').m('dark').cyl('x', 60, 122, 6, 116, 126);
    return s;
  },

  /** Puce sur carte : 128 experts, 43 chargés. */
  chip() {
    const s = new Scene().m('indigo', 'pink');
    s.slab(0, 0, 0, 220, 220, 9, 10); s.m('sky');
    for (let i = 0; i < 12; i++) {
      const t = 60 + i * 9.1, far = [24, 34, 14][i % 3], bend = t + (i - 5.5) * 3.2, z = 9.4, w = 1.1;
      const strip = (p) => { for (let q = 0; q + 1 < p.length; q++) { const [a, b] = [p[q], p[q + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(-(b[1] - a[1]) / d) * w, ((b[0] - a[0]) / d) * w]; s.face([[a[0] + n[0], a[1] + n[1], z], [b[0] + n[0], b[1] + n[1], z], [b[0] - n[0], b[1] - n[1], z], [a[0] - n[0], a[1] - n[1], z]]); } s.line(p.map(([x, y]) => [x, y, z]), ETCH); const e = p[p.length - 1]; s.tile(circle(e[0], e[1], 2.4, 10).map(on.z(z + 0.3)), 'yellow'); };
      strip([[t, 168], [t, 174], [bend, 184], [bend, 220 - far + 6]]); strip([[168, t], [174, t], [184, bend], [220 - far + 6, bend]]); strip([[t, 52], [t, 46], [bend, 36], [bend, far]]); strip([[52, t], [46, t], [36, bend], [far, bend]]);
    }
    s.m('silver').slab(52, 52, 9, 116, 116, 8, 5).m('dark').slab(58, 58, 17, 104, 104, 12, 5).tile(rrect(64, 64, 92, 92, 3, 3).map(on.z(29.4)), 'screen');
    for (const [x, y, c] of [[14, 14, 'yellow'], [196, 16, 'silver'], [14, 196, 'silver']]) s.m(c).box(x, y, 9, 12, 8, 7);
    s.m('silver').cyl('z', 202, 202, 9, 9, 23);
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, lit = new Set(Array.from({ length: 128 }, (_, i) => [rnd(), i]).sort((a, b) => a[0] - b[0]).slice(0, 43).map((p) => p[1]));
    for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) { const x = 70.5 + r * 5.27, y = 74 + c * 10.3, hot = lit.has(r * 8 + c), m = hot ? ['pink', 'orange', 'yellow', 'purple'][(r + c) % 4] : 'dark'; s.m(m); s.face(rect(x - 1.9, y - 3.6, 3.8, 7.2).map(on.z(29.9))); s.mark([x, y, 30], hot ? ACCENT : ETCH); }
    return s;
  },

  /** Baie de disques et loupe : la recherche sur 10 To. */
  search() {
    const s = new Scene().m('dark', 'purple');
    s.slab(0, 0, 0, 128, 84, 196, 4); const f = on.y(84.4), h = on.y(84.8);
    for (let i = 0; i < 7; i++) { const z = 9 + i * 26.4; s.tile(rrect(8, z, 112, 21, 2, 2).map(f), 'silver').bar(h, 15, z + 10.5, 32, z + 10.5, 5, 'dark').tile(circle(111, z + 10.5, 2.8, 12).map(h), i === 4 ? 'purple' : ['green', 'green', 'sky', 'green', 'green', 'yellow', 'green'][i]); for (let v = 0; v < 7; v++) s.bar(h, 46 + v * 8, z + 6, 46 + v * 8, z + 15, 2.4, 'dark'); }
    for (let i = 0; i < 8; i++) s.bar(on.x(128.4), 18 + i * 7, 150, 18 + i * 7, 180, 2.2, 'silver');
    const cx = 92, cz = 96, y = 128, d = Math.SQRT1_2, p = (a, b) => [cx + (a - b) * d, cz - (a + b) * d];
    s.m('purple').prism(circle(cx, cz, 49, 64), 'y', y, y + 9, { smooth: true, hole: circle(cx, cz, 40, 64) }).m('silver').prism([p(47, -4), p(60, -4), p(60, 4), p(47, 4)], 'y', y + 1, y + 8);
    s.m('indigo').prism(capsule(...p(64, 0), ...p(106, 0), 8), 'y', y - 1, y + 10, { smooth: true });
    return s;
  },

  /** Commutateurs réseau et câbles. */
  network() {
    const s = new Scene().m('dark', 'yellow');
    for (const z of [0, 44]) {
      s.m('silver').slab(0, 0, z, 214, 96, 34, 3); const f = on.y(96.4), h = on.y(96.8);
      s.tile(rrect(8, z + 3, 156, 28, 2, 2).map(f), 'dark');
      for (let r = 0; r < 2; r++) for (let c = 0; c < 10; c++) s.tile(rect(12 + c * 15.4, z + 5 + r * 13, 11, 9).map(h), (r * 10 + c * 7 + z) % 5 ? 'screen' : 'green');
      for (let c = 0; c < 2; c++) s.tile(rect(174 + c * 18, z + 8, 13, 16).map(f), 'dark');
      for (let i = 0; i < 7; i++) s.bar(on.x(214.4), 16 + i * 10, z + 10, 16 + i * 10, z + 24, 2.4, 'dark');
    }
    const plug = (c, z0, c2, z1, sag, m) => {
      const a = 17.5 + c * 15.4, b = 17.5 + c2 * 15.4, P = Array.from({ length: 33 }, (_, i) => { const t = i / 32, arc = Math.sin(t * Math.PI); return [a + (b - a) * t, 99 + arc ** 0.5 * sag * 0.45, z0 + (z1 - z0) * t - arc * sag]; }); s.m(m);
      for (let i = 0; i < 32; i++) { const [A, B] = [P[i], P[i + 1]]; s.face([[A[0] - 2, A[1], A[2]], [A[0] + 2, A[1], A[2] + 1], [B[0] + 2, B[1], B[2] + 1], [B[0] - 2, B[1], B[2]]]).face([[A[0], A[1], A[2] - 2], [A[0], A[1], A[2] + 2], [B[0], B[1], B[2] + 2], [B[0], B[1], B[2] - 2]]); } s.line(P.map(([x, y, z]) => [x, y + 1, z + 1]));
      s.box(a - 4, 96, z0 - 4, 8, 7, 8).box(b - 4, 96, z1 - 4, 8, 7, 8);
    };
    plug(0, 53, 2, 9, 26, 'blue'); plug(4, 53, 7, 9, 40, 'orange'); plug(8, 66, 9, 22, 30, 'green'); plug(3, 66, 1, 22, 20, 'pink');
    return s;
  },

  /** Conteneurs de fret. */
  container() {
    const s = new Scene().m('blue', 'yellow');
    const one = (x, y, z, l, m) => {
      s.m(m).box(x, y, z, l, 74, 78);
      for (let u = x + 8; u < x + l - 6; u += 10) s.prism(rect(u, z + 7, 4.4, 64), 'y', y + 74, y + 76);
      const f = on.x(x + l + 0.4); s.line([[y + 37, z], [y + 37, z + 78]].map(f)); for (const v of [12, 27, 47, 62]) s.bar(f, y + v, z + 7, y + v, z + 71, 2.4, 'silver');
      s.tile(rrect(y + 41, z + 32, 13, 10, 1.5, 2).map(on.x(x + l + 0.9)), 'yellow');
    };
    one(0, 0, 0, 220, 'blue'); one(18, 0, 78, 132, 'orange');
    return s;
  },

  /** Palette de cartons. */
  pallet() {
    const s = new Scene().m('brown', 'orange');
    for (const y of [0, 58, 116]) s.box(0, y, 0, 180, 14, 12); for (let i = 0; i < 6; i++) s.box(i * 31.5, 0, 12, 22.5, 130, 5);
    const carton = (x, y, z, w, d, h, m = 'bun', tape = 'paper') => { s.m(m).box(x, y, z, w, d, h); s.tile(rect(x + w / 2 - 3, z + h * 0.62, 6, h * 0.38).map(on.y(y + d + 0.4)), tape).tile(rect(x + w / 2 - 3, y, 6, d).map(on.z(z + h + 0.4)), tape); };
    for (const [x, y] of [[2, 2], [62, 2], [122, 2], [2, 66], [62, 66], [122, 66]]) carton(x, y, 17, 56, 60, 46); for (const [x, y] of [[2, 2], [62, 2], [2, 66]]) carton(x, y, 63, 56, 60, 46);
    carton(62, 66, 63, 56, 60, 46, 'orange'); carton(26, 24, 109, 62, 62, 40);
    s.tile(rect(127, 22, 42, 20).map(on.y(126.4)), 'paper'); for (let i = 0; i < 9; i++) s.tile(rect(130 + i * 4.2, 25, i % 3 ? 1.4 : 2.6, 14).map(on.y(126.8)), 'dark');
    return s;
  },

  /** Portable ouvert sur un site. */
  laptop() {
    const s = new Scene().m('silver', 'blue');
    s.slab(0, 0, 0, 210, 140, 9, 8).tile(rrect(13, 17, 184, 64, 4, 3).map(on.z(9.3)), 'dark');
    for (let r = 0; r < 5; r++) for (let c = 0; c < 12; c++) s.tile(rect(17 + c * 14.8, 21 + r * 11.6, 11.8, 8.8).map(on.z(9.7)), 'screen');
    s.tile(rrect(72, 90, 66, 40, 3, 3).map(on.z(9.3)), 'white');
    const lo = [8, 9], hi = [-34, 138]; s.prism([lo, hi, [hi[0] - 6, hi[1] - 2], [lo[0] - 6, lo[1] - 2]], 'x', 0, 210);
    const { q } = tilted(0, 210, lo, hi), up = (p, n = 1) => p.map(([x, y, z]) => [x, y + 0.6 * n, z + 0.2 * n]);
    s.tile(q(0.025, 0.05, 0.95, 0.9), 'screen').tile(up(q(0.04, 0.07, 0.92, 0.75)), 'paper').tile(up(q(0.04, 0.83, 0.92, 0.09)), 'dark');
    [['red', 0.07], ['yellow', 0.105], ['green', 0.14]].forEach(([m, u]) => s.tile(up(q(u, 0.86, 0.02, 0.03), 2), m));
    s.tile(up(q(0.1, 0.69, 0.34, 0.05), 2), 'dark').tile(up(q(0.1, 0.61, 0.26, 0.025), 2), 'silver').tile(up(q(0.1, 0.56, 0.3, 0.025), 2), 'silver').tile(up(q(0.1, 0.4, 0.17, 0.09), 2), 'blue', ACCENT).tile(up(q(0.54, 0.37, 0.36, 0.37), 2), 'sky');
    ['pink', 'orange', 'teal', 'purple'].forEach((m, c) => s.tile(up(q(0.1 + c * 0.205, 0.12, 0.17, 0.18), 2), m));
    return s;
  },

  /** Ligne de conditionnement. */
  bottles() {
    const s = new Scene().m('dark', 'orange');
    s.slab(0, 18, 40, 236, 60, 12, 6); for (const x of [18, 108, 200]) s.m('silver').box(x, 26, 0, 10, 44, 40);
    for (let x = 10; x < 234; x += 11) s.tile(circle(x, 46, 3.4, 12).map(on.y(78.4)), 'silver');
    [24, 70, 116, 162, 208].forEach((x, i) => {
      const m = ['blue', 'teal', 'orange', 'pink', 'purple'][i];
      s.m('white').revolve(x, 48, [[15, 52, 1], [17, 56], [17, 66]]).m(m).revolve(x, 48, [[17.4, 66, 1], [17.4, 86, 1]]).m('white').revolve(x, 48, [[17, 86], [17, 92], [15, 102], [8, 110], [8, 116, 1]]).m(m).revolve(x, 48, [[9.5, 116, 1], [9.5, 126, 1], [0, 126]]);
    });
    return s;
  },

  /** Cadenas. */
  lock() {
    const s = new Scene().m('silver', 'yellow'), cx = 80;
    const arc = (r, from, to, n) => Array.from({ length: n + 1 }, (_, i) => { const t = from + ((to - from) * i) / n; return [cx + r * Math.cos(t), 150 + r * Math.sin(t)]; });
    s.prism([[cx + 52, 104], ...arc(52, 0, Math.PI, 30), [cx - 52, 104], [cx - 34, 104], ...arc(34, Math.PI, 0, 26), [cx + 34, 104]], 'y', 24, 42, { smooth: true });
    s.m('blue').prism(rrect(0, 0, 160, 112, 14), 'y', 0, 66, { smooth: true }); const f = on.y(66.4), h = on.y(66.8);
    s.tile(rrect(10, 10, 140, 92, 9).map(f), 'sky').tile(circle(cx, 58, 32, 44).map(h), 'paper').tile(circle(cx, 66, 11, 28).map(on.y(67.2)), 'dark', EDGE).tile([[cx - 5, 60], [cx - 8, 38], [cx + 8, 38], [cx + 5, 60]].map(on.y(67.2)), 'dark', EDGE);
    for (const [u, v] of [[20, 20], [140, 20], [20, 92], [140, 92]]) s.tile(circle(u, v, 3.4, 12).map(h), 'blue');
    for (let i = 0; i < 6; i++) s.bar(on.x(160.4), 14 + i * 7.6, 24, 14 + i * 7.6, 88, 2.4, 'indigo');
    return s;
  },

  /** Base de données. */
  database() {
    const s = new Scene().m('sky', 'orange'), cx = 90, cy = 90;
    ['indigo', 'blue', 'sky'].forEach((m, k) => {
      const z = k * 50; s.m(m).revolve(cx, cy, [[70, z, 1], [70, z + 40, 1], [0, z + 40]]); if (k < 2) s.m('white').revolve(cx, cy, [[64, z + 40], [64, z + 50]]);
      for (const a of [8, 17, 26]) { const at = (d, h) => { const t = ((a + d) * Math.PI) / 180; return [cx + 70.6 * Math.cos(t), cy + 70.6 * Math.sin(t), z + h]; }; s.tile([at(-2, 14), at(2, 14), at(2, 26), at(-2, 26)], ['green', 'yellow', 'paper'][(a + k) % 3]); }
      const ring = (h) => Array.from({ length: 25 }, (_, i) => { const t = ((-32 + (154 * i) / 24) * Math.PI) / 180; return [cx + 70.6 * Math.cos(t), cy + 70.6 * Math.sin(t), z + h]; }); s.line(ring(9), ETCH).line(ring(31), ETCH);
    });
    s.tile(circle(cx, cy, 52, 44).map(on.z(140.4)), 'white').tile(circle(cx, cy, 30, 30).map(on.z(140.8)), 'sky');
    [[206, 56, 'pink'], [206, 128, 'orange']].forEach(([x, y, m]) => { s.m(m).box(x, y, 0, 36, 36, 36).m('silver').box(152, y + 15, 14, 54, 6, 6); });
    return s;
  },

  /** Balance. */
  scales() {
    const s = new Scene().m('yellow', 'orange'), cx = 120, cy = 50;
    s.m('dark').revolve(cx, cy, [[44, 0, 1], [44, 9, 1], [32, 13, 1], [32, 20, 1], [0, 20]]).m('yellow').revolve(cx, cy, [[10, 20, 1], [7, 30], [6, 176], [11, 180], [11, 192], [0, 197]]);
    const y = cy - 5, tilt = (x) => 184 + (x - cx) * 0.09; s.prism([[8, tilt(8) - 4], [232, tilt(232) - 4], [232, tilt(232) + 4], [8, tilt(8) + 4]], 'y', y, y + 10).m('orange').cyl('y', cx, 184, 11, y - 3, y + 16, ACCENT, 28);
    for (const x of [14, 226]) {
      const top = tilt(x) - 3, z = top - 92; s.m('orange').revolve(x, cy, [[8, z - 13, 1], [26, z - 8], [36, z, 1], [33, z, 1], [22, z - 6], [0, z - 9]]); s.m('silver');
      for (const a of [25, 145, 265]) { const t = (a * Math.PI) / 180, e = [x + 34 * Math.cos(t), cy + 34 * Math.sin(t), z]; s.line([[x, cy, top], e], ETCH).face([[x - 0.8, cy, top], [x + 0.8, cy, top], [e[0] + 0.8, e[1], e[2]], [e[0] - 0.8, e[1], e[2]]]); }
    }
    s.m('blue').box(2, cy - 11, tilt(14) - 100, 24, 22, 22).m('green').revolve(226, cy, [[0, tilt(226) - 104], [11, tilt(226) - 100], [15, tilt(226) - 90], [11, tilt(226) - 80], [0, tilt(226) - 76]], EDGE, 40);
    return s;
  },

  /** Pièces. */
  coins() {
    const s = new Scene().m('yellow', 'orange');
    s.m('green').slab(-12, -14, -8, 220, 178, 8, 12);
    [[36, 116, 4], [96, 74, 7], [156, 32, 10]].forEach(([x, y, n]) => {
      const H = 13.5, shift = (i) => ((i * 7) % 5) - 2;
      for (let i = 0; i < n; i++) s.m(i % 2 ? 'orange' : 'yellow').revolve(x + shift(i), y - shift(i), [[32, i * H, 1], [32, i * H + H, 1], [0, i * H + H]]);
      const cx = x + shift(n - 1), cy = y - shift(n - 1); s.tile(circle(cx, cy, 25, 34).map(on.z(n * H + 0.4)), 'yellow').tile(rrect(cx - 8, cy - 8, 16, 16, 3, 3).map(on.z(n * H + 0.8)), 'orange', ACCENT);
    });
    return s;
  },

  /** Engrenages. */
  gears() {
    const s = new Scene().m('white', 'orange');
    const gear = (cx, cy, r, teeth, phase) => Array.from({ length: teeth }, (_, i) => [[-0.27, r - 9], [-0.17, r + 5], [0.17, r + 5], [0.27, r - 9]].map(([d, q]) => { const t = ((i + d) / teeth) * TAU + phase; return [cx + q * Math.cos(t), cy + q * Math.sin(t)]; })).flat();
    s.slab(-14, -14, 0, 262, 190, 8, 14);
    const put = (cx, cy, r, teeth, phase, h, m, m2) => { s.m(m).prism(gear(cx, cy, r, teeth, phase), 'z', 8, 8 + h).tile(circle(cx, cy, r - 17, 50).map(on.z(8.4 + h)), m2); if (r > 60) for (let i = 0; i < 6; i++) { const t = (i / 6) * TAU; s.tile(circle(cx + r * 0.55 * Math.cos(t), cy + r * 0.55 * Math.sin(t), 8, 20).map(on.z(8.8 + h)), 'dark'); } s.m('silver').cyl('z', cx, cy, r * 0.17 + 3, 8 + h, 8 + h + 14, EDGE, 32); };
    put(76, 86, 72, 18, 0, 24, 'blue', 'sky'); put(184, 54, 40, 10, 0.02, 24, 'orange', 'yellow'); put(196, 142, 28, 8, 0.2, 24, 'pink', 'purple');
    return s;
  },

  /** Globe. */
  globe() {
    const s = new Scene().m('dark', 'orange'), c = [90, 90, 128], R = 78;
    s.revolve(90, 90, [[50, 0, 1], [50, 8, 1], [16, 14], [8, 24], [8, 52]]);
    s.m('blue').revolve(90, 90, Array.from({ length: 41 }, (_, i) => { const t = -Math.PI / 2 + (i / 40) * Math.PI; return [R * Math.cos(t), c[2] + R * Math.sin(t)]; }), EDGE, 80);
    const p = (lat, lon, r = R + 0.8) => { const a = (lat * Math.PI) / 180, b = (lon * Math.PI) / 180; return [c[0] + r * Math.cos(a) * Math.cos(b), c[1] + r * Math.cos(a) * Math.sin(b), c[2] + r * Math.sin(a)]; };
    // Terres : taches douces, dessinées par petites facettes
    const land = (lat, lon, a, b, turn) => { const at = (k, t) => { const x = k * a * Math.cos(t) * (1 + 0.22 * Math.sin(3 * t + turn)), y = k * b * Math.sin(t) * (1 + 0.18 * Math.cos(2 * t + turn)); return p(lat + y, lon + x / Math.cos((lat * Math.PI) / 180), R + 1); }; s.m('green'); for (let k = 0; k < 6; k++) for (let i = 0; i < 36; i++) { const t = (i / 36) * TAU, u = ((i + 1) / 36) * TAU; s.face([at(k / 6, t), at((k + 1) / 6, t), at((k + 1) / 6, u), at(k / 6, u)]); } s.loop(Array.from({ length: 48 }, (_, i) => at(1, (i / 48) * TAU))); };
    land(46, 24, 26, 15, 1); land(4, 40, 17, 28, 2.4); land(30, 108, 20, 17, 0.4); land(-14, 104, 12, 20, 3.6); land(62, -40, 20, 9, 0);
    s.m('sky'); for (const lat of [-40, -20, 0, 20, 40, 60]) s.line(Array.from({ length: 73 }, (_, i) => p(lat, i * 5)), ETCH); for (let lon = 0; lon < 360; lon += 30) s.line(Array.from({ length: 33 }, (_, i) => p(-80 + i * 5, lon)), ETCH);
    const route = (a, b) => { const P = Array.from({ length: 41 }, (_, i) => { const t = i / 40, q = p(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 1), v = q.map((x, k) => x - c[k]), l = Math.hypot(...v), h = R + 2 + Math.sin(t * Math.PI) * 26; return v.map((x, k) => c[k] + (x / l) * h); }); s.m('orange').line(P, ACCENT); for (let i = 0; i < 40; i++) { const [A, B] = [P[i], P[i + 1]]; s.face([[A[0], A[1], A[2] - 1.3], [A[0], A[1], A[2] + 1.3], [B[0], B[1], B[2] + 1.3], [B[0], B[1], B[2] - 1.3]]).face([[A[0] - 1, A[1] + 1, A[2]], [A[0] + 1, A[1] - 1, A[2]], [B[0] + 1, B[1] - 1, B[2]], [B[0] - 1, B[1] + 1, B[2]]]); } for (const e of [a, b]) s.tile(Array.from({ length: 16 }, (_, i) => p(e[0] + 4 * Math.cos((i / 16) * TAU), e[1] + (4 * Math.sin((i / 16) * TAU)) / Math.cos((e[0] * Math.PI) / 180), R + 1.8)), 'orange', ACCENT); };
    route([8, 72], [44, 22]); route([8, 72], [32, 108]);
    return s;
  },

  // ---------- Nouveaux objets ----------

  /** Écran de supervision : Hélios Pulse, Grafana. */
  monitor() {
    const s = new Scene().m('silver', 'green');
    s.slab(66, 18, 0, 98, 66, 6, 12).box(102, 36, 6, 26, 12, 36).m('dark').prism(rrect(0, 34, 230, 146, 8), 'y', 40, 52, { smooth: true });
    const f = on.y(52.4), h = on.y(52.8), k = on.y(53.2); s.tile(rrect(7, 41, 216, 132, 4, 3).map(f), 'screen');
    s.tile(rrect(14, 94, 136, 72, 4, 3).map(h), 'dark'); const curve = [[20, 108], [34, 118], [48, 112], [62, 130], [76, 124], [90, 142], [104, 134], [118, 152], [132, 146], [144, 158]];
    s.tile([[20, 100], ...curve, [144, 100]].map(k), 'green').m('paper').line(curve.map(on.y(53.6)), ACCENT);
    ['blue', 'sky', 'purple', 'pink', 'orange', 'yellow'].forEach((m, i) => s.tile(rrect(16 + i * 22.6, 50, 15, [22, 30, 18, 36, 26, 32][i], 2, 2).map(h), m));
    s.tile(band(186, 138, 17, 26, -40, 220).map(h), 'dark').tile(band(186, 138, 17, 26, 40, 220).map(k), 'orange').bar(h, 164, 98, 208, 98, 5, 'silver').bar(h, 164, 86, 196, 86, 5, 'dark').bar(h, 164, 74, 204, 74, 5, 'dark').tile(circle(172, 56, 5, 18).map(h), 'green').tile(circle(188, 56, 5, 18).map(h), 'green').tile(circle(204, 56, 5, 18).map(h), 'red');
    return s;
  },

  /** Histogramme : données. */
  chart() {
    const s = new Scene().m('white', 'pink');
    s.slab(-10, -10, 0, 236, 96, 8, 12); [['sky', 38], ['blue', 66], ['indigo', 58], ['purple', 104], ['pink', 142]].forEach(([m, h], i) => s.m(m).slab(4 + i * 42, 14, 8, 32, 48, h, 6));
    const P = [[20, 84], [62, 112], [104, 104], [146, 150], [188, 186]]; s.m('orange'); for (let i = 0; i < 4; i++) s.prism(capsule(...P[i], ...P[i + 1], 3), 'y', 34, 40, { smooth: true }); P.forEach(([u, v]) => s.cyl('y', u, v, 7, 31, 43, ACCENT, 24));
    return s;
  },

  /** Bras robotisé. */
  robot() {
    const s = new Scene().m('dark', 'orange');
    s.slab(0, 0, 0, 200, 130, 8, 14).m('silver').revolve(58, 62, [[40, 8, 1], [40, 24, 1], [30, 30, 1], [30, 44, 1], [0, 44]]);
    s.m('orange').prism(capsule(58, 66, 78, 160, 19, 14), 'y', 50, 74, { smooth: true }).prism(capsule(78, 160, 158, 176, 14, 10), 'y', 54, 70, { smooth: true });
    s.m('dark').cyl('y', 58, 66, 13, 46, 80).cyl('y', 78, 160, 10, 48, 78).m('silver').cyl('y', 158, 176, 9, 50, 74).prism(capsule(158, 170, 158, 140, 7), 'y', 55, 69, { smooth: true });
    s.m('dark').box(142, 52, 122, 32, 20, 8).box(142, 55, 100, 5, 14, 22).box(169, 55, 100, 5, 14, 22).m('blue').box(147, 51, 84, 22, 22, 28).m('teal').box(140, 88, 8, 30, 30, 26);
    s.bar(on.y(74.4), 64, 92, 73, 134, 5, 'yellow');
    return s;
  },

  /** Routeur Wi-Fi. */
  router() {
    const s = new Scene().m('white', 'blue');
    s.slab(0, 0, 0, 200, 110, 26, 16); for (const x of [30, 100, 170]) s.m('dark').cyl('z', x, 14, 7, 26, 34, EDGE, 24).cyl('z', x, 14, 4, 34, 110, EDGE, 20);
    ['green', 'green', 'blue', 'orange', 'silver'].forEach((m, i) => s.tile(circle(28 + i * 18, 13, 4, 18).map(on.y(110.4)), m)); s.bar(on.y(110.4), 140, 13, 176, 13, 5, 'silver');
    s.m('blue'); [20, 40, 60].forEach((r, i) => s.m(['indigo', 'blue', 'sky'][i]).prism(band(100, 122, r, r + 10, 42, 138), 'y', 52, 62, { smooth: true })); s.m('indigo').cyl('y', 100, 122, 9, 52, 62, EDGE, 28);
    return s;
  },

  /** Fenêtre de code. */
  code() {
    const s = new Scene().m('dark', 'pink');
    s.m('indigo').prism(rrect(34, 26, 200, 142, 10), 'y', 0, 10, { smooth: true }).m('dark').prism(rrect(0, 0, 210, 148, 10), 'y', 44, 56, { smooth: true });
    const f = on.y(56.4), h = on.y(56.8); s.tile(rrect(6, 6, 198, 120, 5, 3).map(f), 'screen'); ['red', 'yellow', 'green'].forEach((m, i) => s.tile(circle(16 + i * 14, 137, 4.4, 18).map(f), m));
    [[14, [['purple', 26], ['sky', 44], ['paper', 20]]], [28, [['blue', 34], ['orange', 50]]], [42, [['green', 62], ['paper', 24]]], [42, [['pink', 30], ['yellow', 40], ['sky', 22]]], [28, [['paper', 18], ['purple', 36]]], [14, [['orange', 24]]]].forEach(([u, parts], r) => { let x = u; for (const [m, w] of parts) { s.bar(h, x + 4, 114 - r * 19, x + w - 4, 114 - r * 19, 8, m); x += w + 6; } });
    const chevron = (u, d) => [[u + d * 26, 14], [u, 40], [u + d * 26, 66], [u + d * 36, 56], [u + d * 20, 40], [u + d * 36, 24]];
    s.m('sky').prism(chevron(104, 1), 'y', 66, 80).m('pink').prism(chevron(232, -1), 'y', 66, 80).m('yellow').prism([[154, 12], [165, 12], [183, 68], [172, 68]], 'y', 66, 80);
    return s;
  },

  /** Tablette de dessin et stylet. */
  tablet() {
    const s = new Scene().m('silver', 'pink');
    s.slab(0, 0, 0, 220, 160, 9, 14).tile(rrect(9, 9, 202, 142, 8, 5).map(on.z(9.4)), 'paper'); const h = on.z(9.8), k = on.z(10.2);
    s.tile(circle(58, 52, 28, 44).map(h), 'pink').tile(rrect(80, 62, 52, 52, 8, 5).map(k), 'blue').tile([[150, 28], [186, 76], [126, 80]].map(h), 'yellow').tile(rrect(22, 122, 84, 12, 6, 5).map(h), 'silver').tile(rrect(150, 100, 44, 36, 8, 5).map(h), 'teal');
    s.m('white').prism([[126, 16], [131, 26], [206, 130], [216, 123], [141, 19]].map(([u, v]) => [u, v]), 'y', 104, 116).m('orange').prism([[206, 130], [216, 123], [224, 134], [214, 141]], 'y', 104, 116).m('dark').prism([[122, 10.4], [126, 16], [131, 26], [141, 19]], 'y', 107, 113);
    return s;
  },

  /** Tableau de tâches. */
  board() {
    const s = new Scene().m('silver', 'orange');
    s.box(20, 30, 0, 8, 40, 8).box(202, 30, 0, 8, 40, 8).box(20, 46, 0, 8, 8, 40).box(202, 46, 0, 8, 8, 40).m('white').prism(rrect(0, 26, 230, 150, 8), 'y', 44, 56, { smooth: true });
    [['sky', 10], ['purple', 82], ['green', 154]].forEach(([m, x]) => { s.tile(rrect(x, 34, 66, 134, 5, 3).map(on.y(56.4)), 'silver').bar(on.y(56.8), x + 9, 159, x + 40, 159, 7, m); });
    const card = (x, z, h, m, y = 57) => { s.m('paper').prism(rrect(x, z, 54, h, 4, 3), 'y', y, y + 5, { smooth: true }); s.bar(on.y(y + 5.4), x + 9, z + h - 9, x + 28, z + h - 9, 6, m).bar(on.y(y + 5.4), x + 8, z + h - 19, x + 44, z + h - 19, 3, 'silver'); };
    card(16, 122, 28, 'blue'); card(16, 88, 28, 'pink'); card(16, 54, 28, 'yellow'); card(88, 122, 28, 'orange'); card(160, 122, 28, 'green'); card(160, 88, 28, 'teal'); card(108, 70, 28, 'red', 78);
    return s;
  },

  /** Bulles de discussion. */
  bubbles() {
    const s = new Scene().m('green', 'blue');
    const talk = (x, z, w, h, side) => { const r = 24, out = rrect(x, z, w, h, r, 8), at = side ? x + w - 34 : x + 34; const tail = [[at + 14, z], [at + (side ? 14 : -14), z - 22], [at - 14, z]]; const cut = out.findIndex(([u, v], i) => v <= z + 0.01 && out[(i + 1) % out.length][1] <= z + 0.01); return [...out.slice(0, cut + 1), ...tail.sort((a, b) => a[1] - b[1] || a[0] - b[0]).slice(0, 0), [at - 14, z], [at + (side ? 14 : -14), z - 22], [at + 14, z], ...out.slice(cut + 1)]; };
    s.m('green').prism(talk(70, 88, 150, 84, true), 'y', 0, 22, { smooth: true }); for (let i = 0; i < 2; i++) s.bar(on.y(22.4), 96, 144 - i * 22, [190, 160][i], 144 - i * 22, 9, 'paper');
    s.m('blue').prism(talk(0, 24, 150, 84, false), 'y', 60, 82, { smooth: true }); for (let i = 0; i < 3; i++) s.m('paper').cyl('y', 42 + i * 33, 66, 9, 82, 88, EDGE, 28);
    return s;
  },

  /** Nuage et serveurs. */
  cloud() {
    const s = new Scene().m('dark', 'orange'), disks = [[70, 118, 30], [112, 138, 40], [154, 120, 32], [112, 112, 34]], inside = (u, v) => v >= 88 && (disks.some(([a, b, r]) => (u - a) ** 2 + (v - b) ** 2 <= r * r) || (u >= 70 && u <= 154 && v <= 118));
    const line = Array.from({ length: 120 }, (_, i) => { const t = (i / 120) * TAU; let r = 0; for (let q = 1; q < 120; q += 0.25) if (inside(112 + q * Math.cos(t), 112 + q * Math.sin(t))) r = q; return [112 + r * Math.cos(t), 112 + r * Math.sin(t)]; });
    for (const z of [0, 26]) { s.m('dark').slab(12, 0, z, 200, 100, 22, 6).tile(rrect(20, z + 5, 184, 12, 3, 3).map(on.y(100.4)), 'silver'); ['green', 'green', 'blue', 'orange'].forEach((m, i) => s.tile(circle(32 + i * 13, z + 11, 3, 14).map(on.y(100.8)), m)); s.bar(on.y(100.8), 120, z + 11, 194, z + 11, 3.4, 'dark'); }
    s.m('green').prism([[74, 56], [84, 56], [84, 70], [92, 70], [79, 84], [66, 70], [74, 70]], 'y', 46, 54).m('orange').prism([[140, 84], [150, 84], [150, 70], [158, 70], [145, 56], [132, 70], [140, 70]], 'y', 46, 54);
    s.m('sky').prism(line, 'y', 30, 70, { smooth: true });
    return s;
  },

  /** Bouclier et éclair : alertes ESD. */
  shield() {
    const s = new Scene().m('silver', 'yellow');
    s.slab(16, 0, 0, 148, 84, 8, 14); const side = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [82 * (1 - t ** 2.4), 96 - 82 * t]; });
    const out = [[90, 190], [118, 178], [172, 172], ...side.map(([u, v]) => [90 + u, v]), ...side.slice(0, -1).reverse().map(([u, v]) => [90 - u, v]), [8, 172], [62, 178]], small = out.map(([u, v]) => [90 + (u - 90) * 0.84, 104 + (v - 104) * 0.84]);
    s.m('teal').prism(out, 'y', 24, 50, { smooth: true }).m('white').prism(small, 'y', 50, 54, { smooth: true }).m('yellow').prism([[104, 160], [62, 98], [86, 98], [74, 48], [120, 112], [95, 112]], 'y', 54, 64, { cls: ACCENT });
    return s;
  },

  /** Chandeliers : signaux de trading. */
  candles() {
    const s = new Scene().m('dark', 'yellow');
    s.slab(-10, -6, 0, 244, 78, 8, 12); [[34, 40, 20], [50, 44, 1], [44, 30, 0], [66, 42, 1], [92, 36, 1], [84, 28, 0], [112, 46, 1]].forEach(([z, h, up], i) => { const x = 4 + i * 32; s.m('silver').box(x + 9, 31, z - 16, 4, 4, h + 34).m(up ? 'green' : 'red').slab(x, 22, z, 22, 22, h, 4); });
    const P = [[14, 98], [78, 112], [142, 146], [206, 184]]; s.m('yellow'); for (let i = 0; i < 3; i++) s.prism(capsule(...P[i], ...P[i + 1], 2.4), 'y', 50, 54, { smooth: true }); s.prism([[206, 200], [222, 192], [212, 176]].map(([u, v]) => [u, v]), 'y', 48, 56, { cls: ACCENT });
    return s;
  },

  /** Rayonnage d'atelier. */
  shelf() {
    const s = new Scene().m('dark', 'orange');
    for (const [x, y] of [[0, 0], [202, 0], [0, 72], [202, 72]]) s.m('dark').box(x, y, 0, 8, 8, 196);
    [14, 78, 142].forEach((z, r) => { s.m('silver').box(0, 0, z, 210, 80, 6); [['blue', 'orange', 'blue', 'teal'], ['yellow', 'pink', 'green', 'yellow'], ['purple', 'red', 'sky', 'orange']][r].forEach((m, i) => { if (r === 1 && i === 2) return; const x = 13 + i * 47; s.m(m).box(x, 16, z + 6, 40, 58, r === 2 ? 30 : 38).tile(rrect(x + 9, z + 14, 22, 11, 2, 2).map(on.y(74.4)), 'paper'); }); });
    s.m('green').box(107, 100, 0, 40, 46, 38, ACCENT).tile(rrect(116, 10, 22, 11, 2, 2).map(on.y(146.4)), 'paper');
    return s;
  },

  /** Diplôme : toque et livres. */
  cap() {
    const s = new Scene().m('blue', 'yellow'), book = (x, y, z, m, t) => { s.m('paper').box(x + 4, y + 4, z + 4, 168, 118, t - 8).m(m).box(x, y, z, 178, 126, 4).box(x, y, z + t - 4, 178, 126, 4).box(x, y, z, 5, 126, t); };
    book(0, 10, 0, 'pink', 30); book(12, 0, 30, 'blue', 26);
    s.m('indigo').revolve(98, 66, [[50, 56, 1], [46, 92, 1]]); const q = 96; s.m('indigo').prism([[98 - q, 66], [98, 66 - q], [98 + q, 66], [98, 66 + q]], 'z', 92, 100).m('yellow').cyl('z', 98, 66, 7, 100, 106, EDGE, 24);
    s.tile([[96, 68, 101], [100, 64, 101], [160, 124 - 60 + 26, 101], [156, 128 - 60 + 26, 101]], 'yellow').m('yellow').box(155, 90, 60, 5, 5, 42, ACCENT).revolve(157.5, 92.5, [[4, 60, 1], [9, 40, 1], [0, 40]], ACCENT, 24);
    return s;
  },

  /** Enveloppe et notification. */
  letter() {
    const s = new Scene().m('blue', 'red');
    s.m('blue').prism([[0, 0], [210, 0], [210, 132], [105, 196], [0, 132]], 'y', 0, 8).m('paper').prism(rrect(16, 24, 178, 150, 6), 'y', 9, 14, { smooth: true }); const f = on.y(14.4);
    s.bar(f, 40, 152, 110, 152, 10, 'orange').bar(f, 38, 134, 172, 134, 5, 'silver').bar(f, 38, 121, 160, 121, 5, 'silver').bar(f, 38, 108, 168, 108, 5, 'silver');
    s.m('sky').prism([[0, 0], [105, 78], [0, 132]], 'y', 15, 20).prism([[210, 0], [210, 132], [105, 78]], 'y', 15, 20).m('blue').prism([[0, 0], [210, 0], [105, 86]], 'y', 20, 26);
    s.m('red').cyl('y', 208, 146, 24, 24, 38, ACCENT, 48).tile(rrect(204, 134, 8, 24, 2, 3).map(on.y(38.4)), 'paper');
    return s;
  },

  /** Portique de contrôle : Before You Ship. */
  gate() {
    const s = new Scene().m('dark', 'green');
    s.slab(-20, 30, 24, 300, 66, 12, 6); for (const x of [0, 130, 246]) s.m('silver').box(x, 38, 0, 12, 50, 24); for (let x = -8; x < 276; x += 13) s.tile(circle(x, 30, 3.4, 12).map(on.y(96.4)), 'silver');
    const parcel = (x, m, ok) => { s.m(m).box(x, 42, 36, 46, 42, 42); const f = on.y(84.4); if (ok) s.tile(circle(x + 23, 57, 13, 28).map(f), 'green').tile([[x + 15, 57], [x + 21, 51], [x + 32, 62], [x + 29.5, 64.5], [x + 21, 56], [x + 17.5, 59.5]].map(on.y(84.8)), 'paper'); else s.tile(rect(x + 20, 60, 6, 18).map(f), 'paper'); };
    parcel(-6, 'bun', false); s.m('white').box(104, 8, 0, 34, 18, 150); parcel(98, 'blue', false); parcel(208, 'bun', true);
    s.m('white').box(104, 100, 0, 34, 18, 150).box(104, 8, 126, 34, 110, 26); s.tile(rrect(112, 132, 18, 12, 3, 3).map(on.y(118.4)), 'green').tile(rrect(20, 131, 86, 16, 5, 4).map(on.x(138.4)), 'green', ACCENT); for (let i = 0; i < 5; i++) s.tile(circle(121, 30 + i * 20, 4, 14).map(on.y(118.4)), 'sky');
    return s;
  },

  /** Pont entre deux disques : BitBridge. */
  bridge() {
    const s = new Scene().m('silver', 'red');
    const drive = (x, m) => { s.m('dark').slab(x, 0, 0, 62, 92, 44, 8).tile(rrect(x + 9, 11, 44, 22, 4, 3).map(on.y(92.4)), m).tile(circle(x + 31, 22, 5, 18).map(on.y(92.8)), 'paper').tile(rrect(x + 10, 12, 42, 68, 6, 4).map(on.z(44.4)), m); };
    drive(-30, 'blue'); drive(268, 'green'); s.m('silver').box(28, 26, 44, 244, 40, 7);
    for (const x of [92, 200]) for (const y of [22, 62]) s.m('red').box(x, y, 0, 9, 8, 138); for (const x of [92, 200]) s.m('red').box(x, 22, 120, 9, 48, 8).box(x, 22, 88, 9, 48, 7);
    const sag = (u) => (u < 96 ? 138 - ((96 - u) / 68) * 88 : u > 204 ? 138 - ((u - 204) / 68) * 88 : 66 + 72 * ((u - 150) / 54) ** 2);
    for (const y of [24, 65]) { const P = Array.from({ length: 49 }, (_, i) => 28 + (244 * i) / 48); s.m('orange'); s.prism([...P.map((u) => [u, sag(u) + 1.8]), ...[...P].reverse().map((u) => [u, sag(u) - 1.8])], 'y', y, y + 3, { smooth: true }); for (let u = 40; u < 268; u += 12) if (Math.abs(u - 96) > 6 && Math.abs(u - 204) > 6) s.m('silver').tile(rect(u - 0.8, 51, 1.6, sag(u) - 51).map(on.y(y + 1.5)), 'silver'); }
    return s;
  },

  /** Silex taillé, avec une étincelle. */
  flint() {
    const s = new Scene().m('dark', 'orange'); let seed = 5; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const rings = [[62, 0], [92, 34], [86, 78], [58, 118], [22, 150]].map(([r, z], k) => Array.from({ length: 8 }, (_, i) => { const t = ((i + (k % 2) / 2) / 8) * TAU, q = r * (0.86 + rnd() * 0.26); return [100 + q * Math.cos(t), 92 + q * 0.82 * Math.sin(t), z + (k ? (rnd() - 0.5) * 14 : 0)]; }));
    const mats = ['indigo', 'purple', 'blue', 'indigo', 'sky', 'purple', 'blue', 'indigo']; let q = 0;
    const tri = (a, b, c) => { s.m(mats[(q++ * 5) % 8]).face([a, b, c]); s.loop([a, b, c]); };
    for (let k = 0; k < 4; k++) for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, A = rings[k], B = rings[k + 1]; if (k % 2) { tri(A[i], A[j], B[j]); tri(A[i], B[j], B[i]); } else { tri(A[i], A[j], B[i]); tri(A[j], B[j], B[i]); } }
    const top = [104, 90, 168]; for (let i = 0; i < 8; i++) tri(rings[4][i], rings[4][(i + 1) % 8], top);
    const spark = (x, y, z, r, m) => { s.m(m).prism(Array.from({ length: 8 }, (_, i) => { const t = (i / 8) * TAU + Math.PI / 4, e = i % 2 ? r : r * 0.34; return [x + e * Math.cos(t), z + e * Math.sin(t)]; }), 'y', y, y + 6); };
    spark(182, 120, 150, 26, 'orange'); spark(214, 120, 188, 13, 'yellow'); spark(150, 120, 196, 11, 'pink'); spark(222, 120, 124, 9, 'yellow');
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
// Couleur des points : plus foncée que la matière en mode clair, plus claire en mode sombre
const mix = (h, to, k) => [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k) + to * k)).join(',');
writeFileSync(new URL('../src/palette.json', import.meta.url), JSON.stringify({ n: N, names: NAMES, light: NAMES.map((m) => mix(MATERIALS[m][0], 0, { white: 0.42, silver: 0.36, paper: 0.46, dark: 0.1, screen: 0 }[m] ?? 0.16)), dark: NAMES.map((m) => mix(MATERIALS[m][1], 255, { white: 0.45, silver: 0.4, dark: 0.45, screen: 0.4, paper: 0 }[m] ?? 0.22)) }));
const out = new URL('../public/objects/', import.meta.url).pathname, tmp = `/tmp/objects-raw-${process.pid}/`, only = process.argv.slice(2), SIZE = 1100;
mkdirSync(out, { recursive: true }); rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
for (const [name, make] of Object.entries(objects)) {
  if (only.length && !only.includes(name)) continue;
  const t0 = Date.now(), s = make(), { gap, pts } = s.sample(); pts.sort((a, b) => hilbert(a.x, a.y) - hilbert(b.x, b.y));
  // En-tête : écart entre points. Puis pour chaque point : x, y, matière et genre, rang
  const buf = Buffer.alloc(4 + N * 6); buf.writeFloatLE(gap, 0);
  pts.forEach((p, i) => { const o = 4 + i * 6; buf.writeInt16LE(Math.round(p.x * 20), o); buf.writeInt16LE(Math.round(p.y * 20), o + 2); buf[o + 4] = p.c | (NAMES.indexOf(p.tint) << 2); buf[o + 5] = p.u; });
  writeFileSync(`${out}${name}.bin`, buf); for (const [mode, rgba] of Object.entries(s.paint(SIZE))) writeFileSync(`${tmp}${name}-${mode}.rgba`, rgba);
  console.log(name.padEnd(10), pts.length, 'points, écart', gap.toFixed(1), Date.now() - t0, 'ms');
}
execFileSync('python3', ['-c', `
import glob,os,sys
from PIL import Image
n=int(sys.argv[3]); total=0
for f in glob.glob(sys.argv[1]+'*.rgba'):
    o=sys.argv[2]+os.path.basename(f)[:-5]+'.webp'; Image.frombytes('RGBA',(n,n),open(f,'rb').read()).save(o,quality=82,method=6,alpha_quality=80); total+=os.path.getsize(o)
print('images',total//1024,'Ko')`, tmp, out, String(SIZE)], { stdio: 'inherit' });
