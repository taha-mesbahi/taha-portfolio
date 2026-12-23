/*
  Moteur commun aux scènes en points. Les objets viennent de src/shapes.json,
  calculés par scripts/shapes.mjs. Ce sont toujours les mêmes points : ils passent d'un objet à l'autre.
*/

const TAU = Math.PI * 2;
const COLORS = ['129,216,208', '86,140,136', '255,143,90', '236,250,248'];
let cache;

/** Charge et décode les objets une seule fois. */
export function loadShapes() {
  cache ??= import('./shapes.json').then(({ default: { n, shapes } }) => {
    const out = {};
    for (const [name, { gap, data }] of Object.entries(shapes)) {
      const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0)), view = new DataView(bytes.buffer);
      const s = { gap, x: new Float32Array(n), y: new Float32Array(n), kind: new Uint8Array(n), u: new Float32Array(n) };
      for (let i = 0; i < n; i++) { s.x[i] = view.getInt16(i * 6, true) / 20; s.y[i] = view.getInt16(i * 6 + 2, true) / 20; s.kind[i] = bytes[i * 6 + 4]; s.u[i] = bytes[i * 6 + 5] / 255; }
      out[name] = s;
    }
    return { n, shapes: out };
  });
  return cache;
}

function randomizer(seed) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Place les objets dans une scène de largeur w et de hauteur h. `top` : hauteur réservée au menu. */
export function layOut({ n, shapes }, names, w, h, top = 0, fill = 0.9) {
  const cx = w / 2, cy = top + (h - top) / 2, scale = (Math.min(w, h - top) * fill) / 1000, rnd = randomizer(7);
  const make = (name) => {
    const out = { name, x: new Float32Array(n), y: new Float32Array(n), r: new Float32Array(n), a: new Float32Array(n), kind: new Uint8Array(n), u: new Float32Array(n), wait: new Float32Array(n) };
    if (name === 'cloud') {
      for (let i = 0; i < n; i++) {
        const far = Math.sqrt(-2 * Math.log(1 - rnd() * 0.985)) * 0.36, t = rnd() * TAU;
        out.x[i] = cx + Math.cos(t) * far * w * 0.56; out.y[i] = cy + Math.sin(t) * far * (h - top) * 0.56;
        out.r[i] = 0.7 + rnd() * 1.3; out.a[i] = 0.2 + rnd() * 0.7; out.kind[i] = rnd() < 0.05 ? 2 : 0; out.u[i] = -1; out.wait[i] = rnd() * 0.35;
      }
      return out;
    }
    const s = shapes[name], r = Math.max(0.75, Math.min(2.1, s.gap * scale * 0.27));
    for (let i = 0; i < n; i++) {
      out.x[i] = cx + s.x[i] * scale; out.y[i] = cy + s.y[i] * scale; out.kind[i] = s.kind[i]; out.u[i] = s.u[i];
      out.r[i] = r * (s.kind[i] === 1 ? 0.85 : s.kind[i] === 2 ? 1.15 : 1); out.a[i] = s.kind[i] === 1 ? 0.85 : 1;
      // L'objet se monte depuis le sol : le bas arrive en premier
      out.wait[i] = 0.32 * (1 - (s.y[i] + 500) / 1000) + rnd() * 0.08;
    }
    return out;
  };
  return names.map(make);
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (v) => Math.max(0, Math.min(1, v));
const LEVELS = 8;
const buckets = Array.from({ length: COLORS.length * (LEVELS + 1) }, () => []);

/** Dessine le passage de l'objet A à l'objet B. t va de 0 à 1. `snap` reçoit la position des points. */
export function draw(ctx, w, h, A, B, t, time, still, snap) {
  const n = A.x.length, looseA = A.name === 'cloud' ? 1 - t : 0, looseB = B.name === 'cloud' ? t : 0, loose = still ? 0 : looseA + looseB;
  const rest = still ? 0 : clamp(1 - Math.min(t, 1 - t) * 8), sweep = (time / 5600) % 1, glow = still ? 1 : 0.7 + 0.3 * Math.sin(time / 380);
  ctx.clearRect(0, 0, w, h);
  for (const b of buckets) b.length = 0;
  for (let i = 0; i < n; i++) {
    const k = t <= 0 ? 0 : t >= 1 ? 1 : ease(clamp(t * 1.4 - B.wait[i])), bow = Math.sin(k * Math.PI) * 14;
    let x = A.x[i] + (B.x[i] - A.x[i]) * k + bow * ((i % 7) - 3) * 0.33, y = A.y[i] + (B.y[i] - A.y[i]) * k - bow;
    let r = A.r[i] + (B.r[i] - A.r[i]) * k, a = A.a[i] + (B.a[i] - A.a[i]) * k;
    const near = k < 0.5 ? A : B; let kind = near.kind[i];
    if (snap) { snap.x[i] = x; snap.y[i] = y; snap.r[i] = r; snap.a[i] = a; snap.kind[i] = kind; snap.u[i] = near.u[i]; }
    if (loose) { x += Math.sin(time / 2300 + i * 1.7) * 9 * loose; y += Math.cos(time / 2900 + i * 2.3) * 9 * loose; }
    if (rest && near.u[i] >= 0) {
      if (kind === 2) a *= glow;
      // Un reflet parcourt les traits de l'objet
      else { const d = Math.abs(near.u[i] - sweep), g = clamp(1 - Math.min(d, 1 - d) / 0.03) * rest; if (g > 0.15) { kind = 3; r *= 1 + 0.45 * g; } }
    }
    buckets[kind * (LEVELS + 1) + Math.round(clamp(a) * LEVELS)].push(x, y, r);
  }
  buckets.forEach((list, k) => {
    if (!list.length || k % (LEVELS + 1) === 0) return;
    ctx.fillStyle = `rgba(${COLORS[Math.floor(k / (LEVELS + 1))]},${(k % (LEVELS + 1)) / LEVELS})`; ctx.beginPath();
    for (let i = 0; i < list.length; i += 3) { ctx.moveTo(list[i] + list[i + 2], list[i + 1]); ctx.arc(list[i], list[i + 1], list[i + 2], 0, TAU); }
    ctx.fill();
  });
}

/** Gère la taille, la visibilité et la boucle d'un canvas. `paint` reçoit (ctx, w, h, temps, durée). */
export function runScene(el, build, paint) {
  const ctx = el.getContext('2d'); let w = 0, h = 0, frame = 0, visible = false, last = 0, ready = false;
  const resize = () => {
    const box = el.getBoundingClientRect(), ratio = Math.min(2, window.devicePixelRatio || 1); if (!box.width || !box.height) return;
    w = box.width; h = box.height; el.width = Math.round(w * ratio); el.height = Math.round(h * ratio); ctx.setTransform(ratio, 0, 0, ratio, 0, 0); build(w, h); ready = true;
  };
  const tick = (time) => { frame = 0; if (!visible) return; if (ready) paint(ctx, w, h, time, Math.min(50, time - last)); last = time; frame = requestAnimationFrame(tick); };
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !frame) frame = requestAnimationFrame(tick); });
  const sized = new ResizeObserver(resize); resize(); seen.observe(el); sized.observe(el);
  return () => { cancelAnimationFrame(frame); visible = false; seen.disconnect(); sized.disconnect(); };
}
