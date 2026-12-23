/*
  Le bonnet de Noël en vraie 3D, calculé en direct : il est posé sur la tête du robot et tourne avec elle.
  Tissu : un tube le long d'une ligne qui se plie. Fourrure et pompon : des milliers de poils. La pointe pèse et se balance.
  Repère du bonnet : x à droite, y vers le haut, z vers l'avant. Une unité = le rayon du bourrelet.
*/
const N = 36, SEG = 5, SHADOW = 1024;
const KEY = [-0.457, 0.657, 0.6], FILL = [0.783, 0.278, 0.557], BACK = [0.246, 0.689, -0.689];

// ---------- calculs ----------
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), step = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const times = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const spin = (m, v) => [m[0] * v[0] + m[4] * v[1] + m[8] * v[2], m[1] * v[0] + m[5] * v[1] + m[9] * v[2], m[2] * v[0] + m[6] * v[1] + m[10] * v[2]], unspin = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[4] * v[0] + m[5] * v[1] + m[6] * v[2], m[8] * v[0] + m[9] * v[1] + m[10] * v[2]];
/** Garde seulement la rotation d'une matrice. */
export const rigid = (m) => { const x = unit([m[0], m[1], m[2]]), y = unit([m[4], m[5], m[6]]), z = unit([m[8], m[9], m[10]]); return new Float32Array([...x, 0, ...y, 0, ...z, 0, 0, 0, 0, 1]); };
const lerp = (x, xs, ys) => { let i = 0; while (i < xs.length - 2 && x > xs[i + 1]) i++; return ys[i] + (ys[i + 1] - ys[i]) * clamp((x - xs[i]) / (xs[i + 1] - xs[i])); };

// Hasard toujours identique d'une visite à l'autre
let seed = 7; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, bell = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.2832 * rnd());
const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1; };
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), s = (f) => f * f * (3 - 2 * f), u = s(x - i), v = s(y - j), w = s(z - k), m = (a, b, t) => a + (b - a) * t;
  return m(m(m(hash(i, j, k), hash(i + 1, j, k), u), m(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v), m(m(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), m(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w);
}

// ---------- forme ----------
export const REST = [[0, -0.05, 0], [-0.02, 0.62, 0], [0.03, 1.2, 0.02], [0.42, 1.62, 0.12], [1.02, 1.55, 0.3], [1.36, 1.06, 0.44], [1.43, 0.58, 0.5]];
const radius = (t) => lerp(t, [0, 0.12, 0.3, 0.45, 0.6, 0.75, 0.9, 1], [1, 0.985, 0.8, 0.6, 0.41, 0.26, 0.15, 0.09]);
/** Ligne du bonnet : N points, avec pour chacun la direction et un côté qui ne vrille pas. */
function spine(P) {
  const n = P.length - 1, at = (i) => P[clamp(i, 0, n)], C = [], T = [], A = [];
  for (let s = 0; s < N; s++) {
    const x = Math.min((s / (N - 1)) * n, n - 1e-6), i = Math.floor(x), f = x - i, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    C.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)));
  }
  let u = [0, 0, 1];
  for (let s = 0; s < N; s++) { const t = unit(add(C[Math.min(N - 1, s + 1)], C[Math.max(0, s - 1)], -1)); u = unit(add(u, t, -dot(u, t))); T.push(t); A.push(u); }
  return { C, T, A };
}
const along = (L, t) => { const x = clamp(t) * (N - 1), i = Math.min(Math.floor(x), N - 2), f = x - i, m = (K) => add(mul(K[i], 1 - f), K[i + 1], f), c = m(L.C), n = unit(m(L.T)); let a = m(L.A); a = unit(add(a, n, -dot(a, n))); return { c, n, a, b: cross(n, a) }; };

function cloth(NU, NV) {
  const L = spine(REST), rings = [], points = [], kinks = [];
  for (let j = 0; j <= NV; j++) { const t = j / NV, f = along(L, t), g = along(L, Math.min(1, t + 0.02)), h = along(L, Math.max(0, t - 0.02)); f.bend = add(g.n, h.n, -1); f.kink = len(f.bend); kinks.push(f.kink); rings.push(f); }
  const top = Math.max(...kinks), deep = new Float32Array((NV + 1) * NU);
  for (let j = 0; j <= NV; j++) {
    const t = j / NV, r = radius(t), f = rings[j], into = unit(f.bend);
    for (let i = 0; i < NU; i++) {
      const th = (6.283185 * i) / NU, cs = Math.cos(th), sn = Math.sin(th), d = add(mul(f.a, cs), f.b, sn), p = add(f.c, d, r);
      // Plis : grands creux obliques, fronces près du bord, rides serrées à la pliure
      const soft = 0.1 * noise(cs * 1.7 + 3, sn * 1.7 + 2, t * 4.8 - 3) + 0.05 * noise(cs * 3.2 + 11, sn * 3.2 + 7, t * 13);
      let w = soft + 0.02 * Math.sin(th * 13 + 4 * noise(p[0] * 1.2 + 5, p[1] * 1.2, p[2] * 1.2)) * Math.max(0, 1 - t / 0.24);
      const inner = Math.max(0, dot(d, into)) * (f.kink / top), fold = Math.sin(t * 118 + 2.2 * noise(cs * 2, sn * 2, t * 6)); w += 0.042 * inner * fold; w -= 0.09 * Math.exp(-(((t - 0.4) / 0.05) ** 2)) * Math.max(0, dot(d, into));
      deep[j * NU + i] = 0.9 * soft - 0.2 * inner + 0.09 * inner * fold; points.push(add(p, d, w * (0.35 + r)));
    }
  }
  const V = new Float32Array((NV + 1) * (NU + 1) * 9), local = (f, v) => [dot(v, f.a), dot(v, f.b), dot(v, f.n)]; let o = 0;
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const k = i % NU, f = rings[j], p = points[j * NU + k], du = add(points[j * NU + ((k + 1) % NU)], points[j * NU + ((k + NU - 1) % NU)], -1), dv = add(points[Math.min(NV, j + 1) * NU + k], points[Math.max(0, j - 1) * NU + k], -1);
    let n = unit(cross(du, dv)); if (dot(n, add(p, f.c, -1)) < 0) n = mul(n, -1);
    V.set([j / NV, ...local(f, add(p, f.c, -1)), ...local(f, n), i / NU, clamp(0.86 + 2.6 * deep[j * NU + k], 0.18, 1)], o); o += 9;
  }
  const I = new Uint16Array(NU * NV * 6); o = 0;
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + NU + 1; I.set([a, a + 1, b + 1, a, b + 1, b], o); o += 6; }
  return { V, I };
}

/** Poils : racine, normale, direction, puis longueur, côté, ombre et place le long du tissu. */
function hairs(n, make) { const D = new Float32Array(n * 13); for (let i = 0; i < n; i++) D.set(make(), i * 13); return D; }
const LOCK = Array.from({ length: 4096 }, () => [bell(), bell(), bell()]), lock = (p, k) => LOCK[(Math.imul(Math.floor(p[0] * k), 73856093) ^ Math.imul(Math.floor(p[1] * k), 19349663) ^ Math.imul(Math.floor(p[2] * k), 83492791)) & 4095];
const comb = (p, n, curl, clump, k) => { const l = lock(p, k); let d = unit([n[0] + curl * bell() * 0.55, n[1] + curl * bell() * 0.55, n[2] + curl * bell() * 0.55]); return { d: unit(add(d, l, clump * 0.55)), shade: 1 + 0.07 * l[0] + 0.05 * bell() }; };
const rim = (n) => hairs(n, () => {
  const th = rnd() * 6.2832, ph = rnd() * 6.2832, r = 0.17 + 0.018 * Math.sin(th * 5 + 1) + 0.012 * Math.sin(th * 11), nn = [Math.cos(th) * Math.cos(ph), Math.sin(ph), Math.sin(th) * Math.cos(ph)];
  const p = [Math.cos(th) + nn[0] * r * 0.8, 0.035 * Math.sin(th * 3) + 0.01 * Math.sin(th * 7) + nn[1] * r * 1.15, Math.sin(th) + nn[2] * r * 0.8], c = comb(p, nn, 0.5, 0.55, 9);
  return [...p, ...nn, ...c.d, 0.15 * (0.62 + 0.55 * rnd()), rnd() * 6.2832, c.shade, 0];
});
const ball = (n) => hairs(n, () => { const d = unit([bell(), bell(), bell()]), p = mul(d, 0.12), c = comb(p, d, 0.5, 0.7, 14); return [...p, ...d, ...c.d, 0.17 * (0.62 + 0.55 * rnd()), rnd() * 6.2832, c.shade, 0]; });
const down = (n, V, row) => hairs(n, () => { const i = Math.floor((V.length / 9) * (0.03 + 0.95 * rnd())) * 9, k = Math.min(V.length - 9, i + 9 * row), u = rnd(), v = rnd(), m = (o) => (V[i + o] * (1 - u) + V[i + 9 + o] * u) * (1 - v) + (V[k + o] * (1 - u) + V[Math.min(V.length - 9, k + 9) + o] * u) * v, nn = [V[i + 4], V[i + 5], V[i + 6]], d = unit([nn[0] + 0.5 * bell(), nn[1] + 0.5 * bell(), nn[2] + 0.5 * bell()]); return [m(1), m(2), m(3), ...nn, ...d, 0.021 * (0.5 + 0.7 * rnd()), rnd() * 6.2832, V[i + 8] * (0.92 + 0.16 * rnd()), V[i] * (1 - v) + V[k] * v]; });

function torus(R, r, tall, U, W) { const V = [], I = []; for (let i = 0; i <= U; i++) for (let j = 0; j <= W; j++) { const a = (6.283185 * i) / U, b = (6.283185 * j) / W, n = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]; V.push(Math.cos(a) * R + n[0] * r, n[1] * r * tall + 0.035 * Math.sin(a * 3), Math.sin(a) * R + n[2] * r, ...n); if (i < U && j < W) { const k = i * (W + 1) + j; I.push(k, k + 1, k + W + 2, k, k + W + 2, k + W + 1); } } return { V: new Float32Array(V), I: new Uint16Array(I) }; }
function sphere(r, U, W) { const V = [], I = []; for (let i = 0; i <= U; i++) for (let j = 0; j <= W; j++) { const a = (6.283185 * i) / U, b = Math.PI * (j / W - 0.5), n = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]; V.push(...mul(n, r), ...n); if (i < U && j < W) { const k = i * (W + 1) + j; I.push(k, k + 1, k + W + 2, k, k + W + 2, k + W + 1); } } return { V: new Float32Array(V), I: new Uint16Array(I) }; }

// ---------- shaders ----------
const HEAD = '#version 300 es\nprecision highp float; precision highp sampler2DShadow;\n';
const SPINE = `uniform vec3 C[${N}], A[${N}], T[${N}];
mat3 ring(float t, out vec3 c) { float x = clamp(t, 0., 1.) * ${N - 1}.; int i = min(int(x), ${N - 2}); float f = x - float(i); c = mix(C[i], C[i + 1], f); vec3 n = normalize(mix(T[i], T[i + 1], f)), a = mix(A[i], A[i + 1], f); a = normalize(a - n * dot(a, n)); return mat3(a, cross(n, a), n); }
// Dans le creux de la pliure, le tissu se tasse au lieu de se traverser
vec3 cloth(float t, vec3 off, mat3 f) { vec3 v = f * off; float x = clamp(t, 0., 1.) * ${N - 1}.; int i = clamp(int(x), 1, ${N - 3}); float m = clamp(x - float(i), 0., 1.); vec3 b = mix(T[i + 1] - T[i - 1], T[i + 2] - T[i], m); float l = length(b), s = mix(length(C[i + 1] - C[i - 1]), length(C[i + 2] - C[i]), m); if (l < 1e-3) return v;
  b /= l; float most = .86 * s / l, soft = most * .55, d = dot(v, b); if (d > soft) v += b * (soft + (most - soft) * (1. - exp(-(d - soft) / (most - soft))) - d); return v; }`;
const LIGHT = `uniform mat3 turn; uniform mat4 lamp; uniform sampler2DShadow dark;
float seen(vec3 p, float soft) { vec4 q = lamp * vec4(p, 1.); vec3 s = q.xyz * .5 + .5; float k = 0.; for (int i = 0; i < 8; i++) { float a = float(i) * 2.4, r = sqrt((float(i) + .5) / 8.) * soft; k += textureLod(dark, vec3(s.xy + r * vec2(cos(a), sin(a)), s.z), 0.); } return k / 8.; }
const vec3 KEY = vec3(${KEY}), FILL = vec3(${FILL}), BACK = vec3(${BACK});`;
const OUT = 'vec3 screen(vec3 c) { c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }';
const SHADERS = {
  cloth: [`${HEAD}layout(location=0) in float t; layout(location=1) in vec3 at; layout(location=2) in vec3 nor; layout(location=3) in vec2 more; uniform mat4 clip; ${SPINE}
out vec3 P, Nn; out vec2 uv; out float ao;
void main() { vec3 c; mat3 f = ring(t, c); P = c + cloth(t, at, f); Nn = f * nor; uv = vec2(more.x, t); ao = more.y; gl_Position = clip * vec4(P, 1.); }`,
  `${HEAD}in vec3 P, Nn; in vec2 uv; in float ao; out vec4 color; ${LIGHT} ${OUT}
float h(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y), mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main() {
  // Grain du velours : calculé sur le tissu, il ne glisse pas quand la pointe bouge
  vec3 q = vec3(cos(uv.x * 6.2832), sin(uv.x * 6.2832), uv.y * 4.2) * vec3(vec2(mix(1., .25, uv.y)), 1.); float g = n3(q * 34.), g2 = n3(q * 13. + 4.);
  vec3 bump = vec3(n3(q * 34. + 7.) - .5, g - .5, n3(q * 34. + 13.) - .5) * .22 + vec3(n3(q * 13. + 1.) - .5, g2 - .5, n3(q * 13. + 9.) - .5) * .3;
  // Là où le tissu se chevauche, la vraie facette remplace la direction prévue
  vec3 flatN = normalize(cross(dFdx(P), dFdy(P))), own = normalize(Nn); if ((turn * flatN).z < 0.) flatN = -flatN; own = normalize(mix(flatN, own, smoothstep(-.05, .45, dot(own, flatN))));
  vec3 n = normalize(turn * (own + bump * .55)); if (n.z < 0.) n = normalize(n - 1.2 * vec3(0., 0., n.z));
  float lit = seen(P + own * .035, .022), ndv = clamp(n.z, 0., 1.), rim = pow(1. - ndv, 3.);
  float k = max(0., (dot(n, KEY) + .12) / 1.12) * lit, low = mix(.3, 1., smoothstep(.015, .17, uv.y));
  vec3 base = vec3(.44, .005, .011) * (.88 + .24 * g2), light = vec3(1.62, 1.57, 1.5) * k + vec3(.24, .26, .3) * max(0., dot(n, FILL)) + vec3(.62) * max(0., dot(n, BACK) + .1);
  vec3 sky = vec3(.33, .335, .35) * (.62 + .38 * n.y) * ao * low;
  vec3 c = base * (light * mix(ao, 1., .35) * mix(low, 1., .3) + sky);
  // Reflet du velours : la lumière accroche les fibres sur les bords
  c += vec3(1., .17, .16) * rim * (.075 + .3 * k + .3 * max(0., dot(n, BACK))) * ao; c += vec3(1., .32, .28) * .03 * pow(max(0., dot(n, normalize(KEY + vec3(0., 0., 1.)))), 9.) * lit;
  color = vec4(screen(c), 1.);
}`],
  hair: [`${HEAD}layout(location=0) in vec3 root; layout(location=1) in vec3 nor; layout(location=2) in vec3 dir; layout(location=3) in vec4 more; uniform mat4 clip, place; uniform vec3 fall; uniform vec2 view; uniform float wide, skin; uniform vec3 tint; ${SPINE} ${LIGHT} ${OUT}
out vec3 col;
vec3 curve(vec3 r, vec3 d, vec3 s, float q) { return r + d * (more.x * q) + s * (more.x * .16 * sin(q * 2.6)) + fall * (more.x * .16 * q * q); }
void main() {
  float q = float(gl_VertexID / 2) / ${SEG - 1}., side = float(gl_VertexID % 2) * 2. - 1.; vec3 c; mat3 f = ring(more.w, c);
  vec3 r = skin > .5 ? c + cloth(more.w, root, f) : (place * vec4(root, 1.)).xyz, d = skin > .5 ? f * dir : mat3(place) * dir, n = skin > .5 ? f * nor : mat3(place) * nor;
  vec3 s = normalize(cross(d, vec3(cos(more.y), sin(more.y), .35))), p = curve(r, d, s, q), p2 = curve(r, d, s, q + .06), tan3 = normalize(p2 - p);
  vec4 a = clip * vec4(p, 1.), b = clip * vec4(p2, 1.); vec2 e = (b.xy / b.w - a.xy / a.w) * view; e = length(e) > 1e-5 ? normalize(e) : vec2(1., 0.);
  float w = max(.5, wide) * (1. - .72 * q); a.xy += vec2(-e.y, e.x) * side * w / view * a.w; gl_Position = a;
  vec3 nv = turn * normalize(mix(n, tan3, .35)), tv = turn * tan3; float lit = seen(p + n * .05, .035);
  float key = max(0., (dot(nv, KEY) + .42) / 1.42) * lit, deep = mix(skin > .5 ? .85 : .5, 1., pow(q, .8)), sheen = pow(sqrt(max(0., 1. - pow(dot(tv, normalize(KEY + vec3(0., 0., 1.))), 2.))), 14.);
  vec3 light = vec3(1.02, 1., .97) * key + vec3(.17, .185, .21) * max(0., (dot(nv, FILL) + .3) / 1.3) + vec3(.36) * max(0., dot(nv, BACK) + .15) + vec3(.40, .41, .43) * (.62 + .38 * nv.y);
  vec3 k = tint * light * deep * more.z + tint * .10 * sheen * lit * q; col = screen(k * (skin > .5 ? 1. : .93));
}`, `${HEAD}in vec3 col; out vec4 color; void main() { color = vec4(col, 1.); }`],
  solid: [`${HEAD}layout(location=0) in vec3 at; layout(location=1) in vec3 nor; uniform mat4 clip, place; uniform mat3 turn; out vec3 P, Nn; void main() { P = (place * vec4(at, 1.)).xyz; Nn = turn * (mat3(place) * nor); gl_Position = clip * vec4(P, 1.); }`,
  `${HEAD}in vec3 P, Nn; uniform float mode, press; ${LIGHT} ${OUT} out vec4 color;
void main() {
  // Tête du robot : invisible, elle cache l'arrière du bonnet et reçoit seulement son ombre
  if (mode > .5) { float d = max(0., length(vec2(length(P.xz) - 1., min(0., P.y))) - .16); color = vec4(0., 0., 0., press * .82 * exp(-pow(d / .3, 1.25))); return; }
  vec3 n = normalize(Nn); float k = max(0., (dot(n, KEY) + .4) / 1.4) * seen(P, .03); color = vec4(screen(vec3(.6, .59, .57) * (k + .36)), 1.);
}`],
  castCloth: [`${HEAD}layout(location=0) in float t; layout(location=1) in vec3 at; uniform mat4 lamp; ${SPINE} void main() { vec3 c; mat3 f = ring(t, c); gl_Position = lamp * vec4(c + cloth(t, at, f), 1.); }`, `${HEAD}void main() {}`],
  castSolid: [`${HEAD}layout(location=0) in vec3 at; uniform mat4 lamp, place; void main() { gl_Position = lamp * place * vec4(at, 1.); }`, `${HEAD}void main() {}`],
};

/**
 * Prépare le bonnet. `head` : la forme de la tête { position, index } et `fitting`, la matrice qui la place dans le repère du bonnet.
 * Rend une image dans `canvas`, à recopier dans le décor.
 */
export function createHat({ head, fitting, light = false }) {
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const programs = Object.fromEntries(Object.entries(SHADERS).map(([name, code]) => {
    const p = gl.createProgram(); code.forEach((text, i) => { const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); }); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`${name} : ${gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join(' ')} ${gl.getProgramInfoLog(p)}`);
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const key = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[key] = gl.getUniformLocation(p, key); } return [name, { p, u }];
  }));
  const buffer = (data, kind = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, data, gl.STATIC_DRAW); return b; };
  const mesh = (data, sizes, index, instanced = false) => {
    const vao = gl.createVertexArray(), stride = sizes.reduce((a, b) => a + b, 0); gl.bindVertexArray(vao); buffer(data); let o = 0; sizes.forEach((s, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, stride * 4, o * 4); if (instanced) gl.vertexAttribDivisor(i, 1); o += s; });
    if (index) buffer(index, gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null); return { vao, n: index ? index.length : data.length / stride, type: index instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, instanced };
  };
  const dense = light ? 0.5 : 1, fabric = cloth(light ? 88 : 128, light ? 110 : 160), solidHead = new Float32Array((head.position.length / 3) * 6); for (let i = 0; i < head.position.length / 3; i++) solidHead.set(head.position.subarray(i * 3, i * 3 + 3), i * 6);
  const M = { cloth: mesh(fabric.V, [1, 3, 3, 2], fabric.I), rim: mesh(rim(Math.round(40000 * dense)), [3, 3, 3, 4], null, true), ball: mesh(ball(Math.round(14000 * dense)), [3, 3, 3, 4], null, true), down: mesh(down(Math.round(20000 * dense), fabric.V, (light ? 88 : 128) + 1), [3, 3, 3, 4], null, true), ring: mesh(...Object.values(torus(1, 0.165, 1.15, 72, 16)).flatMap((v, i) => (i ? [v] : [v, [3, 3]]))), core: mesh(...Object.values(sphere(0.15, 20, 12)).flatMap((v, i) => (i ? [v] : [v, [3, 3]]))), head: mesh(solidHead, [3, 3], head.index) };
  const depth = gl.createTexture(), frame = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, depth); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SHADOW, SHADOW, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['COMPARE_MODE', 'COMPARE_REF_TO_TEXTURE'], ['COMPARE_FUNC', 'LEQUAL']]) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${k}`], gl[v]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.DEPTH_TEST);

  const id = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const use = (name, set) => { const { p, u } = programs[name]; gl.useProgram(p); for (const [k, v] of Object.entries(set)) { const l = u[k]; if (!l) continue; if (typeof v === 'number') gl.uniform1f(l, v); else if (v.length === 16) gl.uniformMatrix4fv(l, false, v); else if (v.length === 9) gl.uniformMatrix3fv(l, false, v); else if (v.length === 2) gl.uniform2fv(l, v); else gl.uniform3fv(l, v); } };
  let share = 1; const paint = (m) => { gl.bindVertexArray(m.vao); if (m.instanced) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, SEG * 2, Math.round(m.n * share)); else gl.drawElements(gl.TRIANGLES, m.n, m.type, 0); };
  const flat = (K) => new Float32Array(K.flat());

  // ---------- la pointe : cinq masses reliées, avec de l'inertie et du poids ----------
  const TIP = add(REST[6], unit(add(REST[6], REST[5], -1)), 0.17), LINE = [...REST, TIP], LINKS = LINE.map((p, i) => (i ? len(add(p, LINE[i - 1], -1)) : 0)), STIFF = [0, 0, 0, 900, 330, 170, 125, 120], DAMP = [0, 0, 0, 24, 11, 6.4, 4.6, 4.2];
  let X = null, V = LINE.map(() => [0, 0, 0]);
  /** `pose` : rotation du bonnet dans le monde. `lift` : hauteur au-dessus de la tête, pour la chute. */
  function swing(dt, pose, lift) {
    const up = unspin(pose, [0, 1, 0]), goal = LINE.map((p, i) => { const g = i > 3 ? (i - 3) * 0.16 : 0; return add(add(spin(pose, p), spin(pose, add([0, 1, 0], up, -1)), g), [0, lift, 0]); });
    if (!X) X = goal.map((p) => [...p]);
    const count = Math.max(1, Math.ceil(dt / 0.006)), h = dt / count;
    for (let s = 0; s < count; s++) for (let i = 0; i < 8; i++) {
      if (i < 3) { X[i] = [...goal[i]]; continue; }
      const pull = add(add(goal[i], X[i], -1), [0, 0, 0]); V[i] = add(mul(V[i], Math.exp(-DAMP[i] * h)), pull, STIFF[i] * h); X[i] = add(X[i], V[i], h);
      const d = add(X[i], X[i - 1], -1), l = len(d), ok = clamp(l, LINKS[i] * 0.96, LINKS[i] * 1.05); if (l !== ok) { const fixed = add(X[i - 1], d, ok / l); V[i] = add(V[i], add(fixed, X[i], -1), 0.5 / h); X[i] = fixed; }
      if (i > 4) {
        // La pointe et le pompon restent hors du bonnet
        const q = unspin(pose, add(X[i], [0, lift, 0], -1)), r = Math.hypot(q[0], q[2]) || 1e-3, free = lerp(q[1], [-0.4, 0.28, 0.42, 1.1, 1.5], [1.2, 1.2, 0.98, 0.72, 0]) + (i === 7 ? 0.21 : 0.15);
        if (r < free) { const out = spin(pose, [(q[0] / r) * (free - r), 0, (q[2] / r) * (free - r)]); X[i] = add(X[i], out); const n = unit(out), into = dot(V[i], n); if (into < 0) V[i] = add(V[i], n, -into * 1.2); }
      }
    }
    return X.map((p) => unspin(pose, add(p, [0, lift, 0], -1)));
  }

  return {
    canvas, reset() { X = null; },
    /**
     * `model` : bonnet vers monde. `view` et `lens` : la caméra du robot. `box` : zone de l'écran à dessiner { x, y, size } en points, `w` × `h` l'écran, `scale` pixels par point, `share` la part de poils à dessiner.
     */
    draw({ dt, model, view, lens, lift = 0, press = 1, box, w, h, scale, share: part = 1 }) {
      share = part; const thick = 1 / Math.sqrt(share);
      const size = Math.round(Math.min(1500, box.size * scale)); if (canvas.width !== size) canvas.width = canvas.height = size;
      const pose = rigid(model), points = swing(dt, pose, lift), L = spine(points.slice(0, 7)), S = { C: flat(L.C), T: flat(L.T), A: flat(L.A) };
      // Projection recadrée sur la zone du bonnet
      const crop = new Float32Array(id); crop[0] = w / box.size; crop[5] = h / box.size; crop[12] = -((box.x / w) * 2 - 1) * crop[0]; crop[13] = -(1 - (box.y / h) * 2) * crop[5];
      const eye = times(view, model), clip = times(crop, times(lens, eye)), r = rigid(eye), turn = new Float32Array([r[0], r[1], r[2], r[4], r[5], r[6], r[8], r[9], r[10]]);
      const z = unspin(r, unit(KEY)), x = unit(cross([0, 1, 0.01], z)), y = cross(z, x), k = 1 / 2.35, mid = [0.35, 0.45, 0.1], lamp = new Float32Array([x[0] * k, y[0] * k, -z[0] * k * 0.6, 0, x[1] * k, y[1] * k, -z[1] * k * 0.6, 0, x[2] * k, y[2] * k, -z[2] * k * 0.6, 0, -dot(x, mid) * k, -dot(y, mid) * k, dot(z, mid) * k * 0.6, 1]);
      const end = points[7], ax = unit(add(end, points[5], -1)), side = unit(cross(ax, [0.2, 0.1, 1])), third = cross(side, ax), tip = new Float32Array([...side, 0, ...ax, 0, ...third, 0, ...end, 1]);

      gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.viewport(0, 0, SHADOW, SHADOW); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4); gl.disable(gl.BLEND);
      use('castCloth', { lamp, ...S }); paint(M.cloth); use('castSolid', { lamp, place: id }); paint(M.ring); use('castSolid', { place: tip }); paint(M.core);
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, size, size); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, depth);

      // La tête d'abord : son ombre, et ce qu'elle cache
      use('solid', { clip, place: fitting, turn, lamp, mode: 1, press }); paint(M.head);
      const same = { clip, turn, lamp, ...S }, room = new Float32Array([size / 2, size / 2]), fine = (size / box.size) * (box.size / 5.2) / 100;
      use('cloth', same); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); paint(M.cloth); gl.disable(gl.CULL_FACE); use('solid', { ...same, place: id, mode: 0 }); paint(M.ring); use('solid', { place: tip }); paint(M.core);
      const fall = unspin(pose, [0, -1, 0]);
      use('hair', { ...same, view: room, fall, skin: 1, wide: 0.3 * fine * thick, tint: [0.62, 0.012, 0.02], place: id }); paint(M.down);
      use('hair', { skin: 0, wide: (light ? 0.95 : 0.66) * fine * thick, tint: [0.95, 0.94, 0.925], place: id }); paint(M.rim); use('hair', { place: tip }); paint(M.ball);
      return canvas;
    },
    drop() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
