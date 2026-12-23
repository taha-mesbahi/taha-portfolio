/*
  Moteur des scènes. Des points colorés dessinent un objet, puis l'objet devient plein, avec ses matières et son ombre.
  Les objets sont calculés par scripts/objects.mjs et chargés un par un, à la demande.
*/
import PALETTE from './palette.json';
import { currentTheme } from './theme';

const TAU = Math.PI * 2, N = PALETTE.n, LEVELS = 8, TINTS = PALETTE.names.length, SHINE = TINTS, REACH = 1.3;
const base = `${import.meta.env.BASE_URL}objects/`;
const clamp = (v) => Math.max(0, Math.min(1, v)), ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const BRIGHT = ['blue', 'sky', 'indigo', 'purple', 'pink', 'red', 'orange', 'yellow', 'green', 'teal'].map((n) => PALETTE.names.indexOf(n));

const points = new Map(), solids = new Map();
function loadPoints(name) {
  if (!points.has(name)) points.set(name, fetch(`${base}${name}.bin`).then((r) => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); }).then((buf) => {
    const v = new DataView(buf), s = { gap: v.getFloat32(0, true), x: new Float32Array(N), y: new Float32Array(N), kind: new Uint8Array(N), tint: new Uint8Array(N), u: new Float32Array(N) };
    for (let i = 0; i < N; i++) { const o = 4 + i * 6; s.x[i] = v.getInt16(o, true) / 20; s.y[i] = v.getInt16(o + 2, true) / 20; s.kind[i] = v.getUint8(o + 4) & 3; s.tint[i] = v.getUint8(o + 4) >> 2; s.u[i] = v.getUint8(o + 5) / 255; }
    return s;
  }));
  return points.get(name);
}
/** Charge plusieurs objets. 'cloud' est le nuage de départ, sans fichier. */
export const loadObjects = async (names) => { const list = [...new Set(names)].filter((n) => n !== 'cloud'), got = await Promise.all(list.map(loadPoints)); return Object.fromEntries(list.map((n, i) => [n, got[i]])); };

/** Image pleine d'un objet dans le thème courant. */
function solid(name, theme) {
  const key = `${name}-${theme}`;
  if (!solids.has(key)) { const s = { img: new Image(), at: 0 }; s.img.decoding = 'async'; s.img.src = `${base}${key}.webp`; s.img.decode().then(() => { s.at = performance.now(); }).catch(() => {}); solids.set(key, s); }
  return solids.get(key);
}

function randomizer(seed) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const arrays = () => ({ x: new Float32Array(N), y: new Float32Array(N), r: new Float32Array(N), a: new Float32Array(N), kind: new Uint8Array(N), tint: new Uint8Array(N), u: new Float32Array(N), wait: new Float32Array(N) });

/** Place les objets dans une scène de largeur w et de hauteur h. `top` : hauteur réservée au menu. */
export function layOut(shapes, names, w, h, top = 0, fill = 0.9) {
  const cx = w / 2, cy = top + (h - top) / 2, scale = (Math.min(w, h - top) * fill) / 1000, rnd = randomizer(7);
  return names.map((name) => {
    const out = { name, cx, cy, scale, ...arrays() };
    if (name === 'cloud') {
      for (let i = 0; i < N; i++) {
        const far = Math.sqrt(-2 * Math.log(1 - rnd() * 0.985)) * 0.36, t = rnd() * TAU;
        out.x[i] = cx + Math.cos(t) * far * w * 0.56; out.y[i] = cy + Math.sin(t) * far * (h - top) * 0.56;
        out.r[i] = (0.9 + rnd() * 2.1) * Math.min(1, 0.45 + scale); out.a[i] = 0.45 + rnd() * 0.55; out.tint[i] = BRIGHT[Math.floor(rnd() * BRIGHT.length)]; out.u[i] = -1; out.wait[i] = rnd() * 0.35;
      }
      return out;
    }
    const s = shapes[name], r = Math.max(0.7, Math.min(2, s.gap * scale * 0.27));
    for (let i = 0; i < N; i++) {
      out.x[i] = cx + s.x[i] * scale; out.y[i] = cy + s.y[i] * scale; out.kind[i] = s.kind[i]; out.tint[i] = s.tint[i]; out.u[i] = s.u[i];
      out.r[i] = r * (s.kind[i] === 1 ? 0.85 : s.kind[i] === 2 ? 1.1 : 1); out.a[i] = s.kind[i] === 1 ? 0.8 : 1;
      // L'objet se monte depuis le sol : le bas arrive en premier
      out.wait[i] = 0.32 * (1 - (s.y[i] + 500) / 1000) + rnd() * 0.08;
    }
    return out;
  });
}
export const freeze = (L) => { const c = arrays(); for (const k of ['x', 'y', 'r', 'a', 'kind', 'tint', 'u']) c[k].set(L.live[k]); return { name: '', cx: L.cx, cy: L.cy, scale: L.scale, ...c }; };
export const recorder = arrays;

const buckets = Array.from({ length: (TINTS + 1) * (LEVELS + 1) }, () => []);

/**
 * Dessine le passage de l'objet A à l'objet B, t de 0 à 1.
 * opts : still (mouvement réduit), quiet (pas de reflet), snap (reçoit la position des points).
 * Retourne vrai si l'image affichée n'est pas encore définitive.
 */
export function draw(ctx, w, h, A, B, t, time, { still = false, quiet = false, snap = null } = {}) {
  const theme = currentTheme(), colors = PALETTE[theme], looseA = A.name === 'cloud' ? 1 - t : 0, looseB = B.name === 'cloud' ? t : 0, loose = still ? 0 : looseA + looseB;
  const rest = still || quiet ? 0 : clamp(1 - Math.min(t, 1 - t) * 8), sweep = (time / 5200) % 1; let pending = false, body = 0;
  ctx.clearRect(0, 0, w, h);
  for (const [L, k] of [[A, clamp(1 - t * 5)], [B, clamp((t - 0.78) / 0.22)]]) {
    if (!L.name || L.name === 'cloud' || k <= 0 || (L === B && A === B)) continue;
    const s = solid(L.name, theme); if (!s.at) { pending = true; continue; }
    const shown = still ? 1 : clamp((performance.now() - s.at) / 450), a = k * k * (3 - 2 * k) * shown, size = 1000 * REACH * L.scale; if (shown < 1) pending = true;
    body = Math.max(body, a); ctx.globalAlpha = a; ctx.drawImage(s.img, L.cx - size / 2, L.cy - size / 2 + (1 - k) * 10, size, size);
  }
  ctx.globalAlpha = 1; for (const b of buckets) b.length = 0;
  const veil = 1 - 0.72 * body, light = quiet && B.scale < 0.34 ? 2 : 1, grow = light > 1 ? 1.3 : 1; // petite carte : un point sur deux suffit
  for (let i = 0; i < N; i += light) {
    const k = t <= 0 ? 0 : t >= 1 ? 1 : ease(clamp(t * 1.4 - B.wait[i])), bow = Math.sin(k * Math.PI) * 14;
    let x = A.x[i] + (B.x[i] - A.x[i]) * k + bow * ((i % 7) - 3) * 0.33, y = A.y[i] + (B.y[i] - A.y[i]) * k - bow, r = (A.r[i] + (B.r[i] - A.r[i]) * k) * grow, a = A.a[i] + (B.a[i] - A.a[i]) * k;
    const near = k < 0.5 ? A : B; let tint = near.tint[i];
    if (snap) { snap.x[i] = x; snap.y[i] = y; snap.r[i] = r; snap.a[i] = a; snap.kind[i] = near.kind[i]; snap.tint[i] = tint; snap.u[i] = near.u[i]; }
    if (loose) { x += Math.sin(time / 2300 + i * 1.7) * 9 * loose; y += Math.cos(time / 2900 + i * 2.3) * 9 * loose; }
    a *= near.u[i] >= 0 ? veil : 1;
    // Un reflet parcourt les arêtes de l'objet
    if (rest && near.u[i] >= 0) { const d = Math.abs(near.u[i] - sweep), g = clamp(1 - Math.min(d, 1 - d) / 0.035) * rest; if (g > 0.12) { tint = body > 0.5 ? SHINE : tint; r *= 1 + 0.5 * g; a = Math.max(a, g); } }
    buckets[tint * (LEVELS + 1) + Math.round(clamp(a) * LEVELS)].push(x, y, r);
  }
  buckets.forEach((list, b) => {
    const level = b % (LEVELS + 1); if (!list.length || !level) return;
    ctx.fillStyle = `rgba(${colors[(b / (LEVELS + 1)) | 0] ?? '255,255,255'},${level / LEVELS})`; ctx.beginPath();
    for (let i = 0; i < list.length; i += 3) { const r = list[i + 2]; if (r < 0.85) ctx.rect(list[i] - r, list[i + 1] - r, 2 * r, 2 * r); else { ctx.moveTo(list[i] + r, list[i + 1]); ctx.arc(list[i], list[i + 1], r, 0, TAU); } }
    ctx.fill();
  });
  return pending;
}

// Tant que l'écran de chargement couvre la page, rien n'est dessiné : tout le processeur va au robot
let covered = true;
export const uncover = () => { covered = false; };

/** Appelle `run` une fois, quand l'élément approche de l'écran. Retourne de quoi annuler. */
export function whenNear(el, run, margin = '900px') {
  const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); run(); } }, { rootMargin: margin });
  seen.observe(el); return () => seen.disconnect();
}

/** Gère la taille, la visibilité et la boucle d'un canvas. `paint` reçoit (ctx, w, h, temps, durée). */
export function runScene(el, build, paint) {
  const ctx = el.getContext('2d'); let w = 0, h = 0, frame = 0, visible = false, last = 0, ready = false;
  const resize = () => {
    const ratio = Math.min(2, window.devicePixelRatio || 1); if (!el.clientWidth || !el.clientHeight) return;
    w = el.clientWidth; h = el.clientHeight; el.width = Math.round(w * ratio); el.height = Math.round(h * ratio); ctx.setTransform(ratio, 0, 0, ratio, 0, 0); build(w, h); ready = true;
  };
  const tick = (time) => { frame = 0; if (!visible) return; if (ready && !covered) paint(ctx, w, h, time, Math.min(400, time - last)); last = time; frame = requestAnimationFrame(tick); };
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !frame) frame = requestAnimationFrame(tick); }, { rootMargin: '80px' });
  const sized = new ResizeObserver(resize); resize(); seen.observe(el); sized.observe(el);
  return () => { cancelAnimationFrame(frame); visible = false; seen.disconnect(); sized.disconnect(); };
}
