import { currentTheme } from './theme';

/*
  Le cordon du badge, dessiné sur un canvas : deux rubans tissés qui vrillent et se plissent, une couture, un mousqueton en acier et leur ombre sur le mur.
  La trame et le mousqueton sont des images calculées à part (public/badge). Le ruban est posé tranche par tranche le long de sa courbe.
*/
const base = `${import.meta.env.BASE_URL}badge/`, WIDTH = 23, SLICE = 2.6;
const TINT = { light: { cloth: [42, 45, 52], shine: 0.24 }, dark: { cloth: [78, 83, 94], shine: 0.34 } };
export const CLIP = 55; // longueur du mousqueton, de la couture à la carte

const load = (name) => { const img = new Image(); img.decoding = 'async'; img.src = base + name; return img; };
let art;
const images = () => (art ||= { weave: load('trame.webp'), hook: load('attache.webp') });

/** Trame teintée pour le thème, avec sa couture. */
function cloth(theme) {
  const { weave } = images(), [r, g, b] = TINT[theme].cloth, c = document.createElement('canvas'); c.width = weave.naturalWidth; c.height = weave.naturalHeight;
  const x = c.getContext('2d'); x.drawImage(weave, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${r * 1.55},${g * 1.55},${b * 1.55})`; x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = 'screen'; x.fillStyle = `rgb(${r * 0.32},${g * 0.32},${b * 0.32})`; x.fillRect(0, 0, c.width, c.height); return c;
}

/** Courbe régulière à travers les points de la sangle : { x, y, a (angle), s (distance) } tous les SLICE pixels. */
function trace(nodes, step) {
  const out = [], n = nodes.length; let px = nodes[0].x, py = nodes[0].y, s = 0, left = 0;
  for (let i = 0; i < n - 1; i++) {
    const a = nodes[Math.max(0, i - 1)], b = nodes[i], c = nodes[i + 1], d = nodes[Math.min(n - 1, i + 2)], parts = Math.max(4, Math.ceil(Math.hypot(c.x - b.x, c.y - b.y) / 2));
    for (let k = 1; k <= parts; k++) {
      const t = k / parts, t2 = t * t, t3 = t2 * t, f = (p, q, r, z) => 0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - z) * t2 + (3 * q - p - 3 * r + z) * t3), x = f(a.x, b.x, c.x, d.x), y = f(a.y, b.y, c.y, d.y), len = Math.hypot(x - px, y - py) || 1e-6;
      let at = left; while (at < len) { out.push({ x: px + ((x - px) * at) / len, y: py + ((y - py) * at) / len, a: Math.atan2(y - py, x - px), s: s + at }); at += step; }
      left = at - len; s += len; px = x; py = y;
    }
  }
  return out;
}

export function createRibbon(front, wall) {
  const g = front.getContext('2d'), m = wall.getContext('2d'); let w = 0, h = 0, ratio = 1, tiles = {};
  const { weave, hook } = images(), ready = () => weave.complete && hook.complete && weave.naturalWidth > 0;

  /** `side` : -1 à gauche, 1 à droite. `slack` : de combien la sangle est détendue, elle vrille alors davantage. */
  function strap(points, side, tile, scale, slack, theme) {
    const total = points.length ? points[points.length - 1].s : 1, wide = WIDTH * scale, k = tile.width / wide, shine = TINT[theme].shine;
    for (const p of points) {
      const u = p.s / total, twist = side * (1.12 * (1 - u) ** 1.4 - 0.24) + 0.16 * Math.sin(u * 7 + side) + slack * 1.5 * Math.sin(u * 8.5 + side * 1.7), face = Math.cos(twist), across = Math.max(0.16, Math.abs(face)) * wide, tone = 0.06 + 0.8 * Math.sin(twist * 1.15 + 0.3) + 0.12 * Math.sin(u * 21 + side);
      g.save(); g.translate(p.x, p.y); g.rotate(p.a - Math.PI / 2);
      g.drawImage(tile, 0, (p.s * k) % (tile.height - SLICE * scale * k - 1), tile.width, SLICE * scale * k, -across / 2, -SLICE * scale * 0.5, across, SLICE * scale + 0.7);
      // Lumière selon l'orientation du tissu, plus sombre en approchant de la couture
      const shade = Math.max(0, -tone) * 0.75 + (face < 0 ? 0.24 : 0) + 0.3 * u ** 14; if (shade > 0.01) { g.fillStyle = `rgba(0,0,0,${shade.toFixed(3)})`; g.fillRect(-across / 2, -SLICE * scale * 0.5, across, SLICE * scale + 0.7); }
      if (tone > 0) { g.fillStyle = `rgba(255,255,255,${(tone * shine).toFixed(3)})`; g.fillRect(-across / 2 + across * 0.12, -SLICE * scale * 0.5, across * 0.36, SLICE * scale + 0.7); }
      g.restore();
    }
  }
  /** Bout cousu : le ruban passe dans l'anneau, revient sur lui-même et une couture le ferme. */
  function sewn(tile, scale, theme) {
    const wide = WIDTH * scale * 1.04, tall = 31 * scale, top = -22 * scale, k = tile.width / wide;
    g.beginPath(); g.roundRect(-wide / 2, top, wide, tall, [2 * scale, 2 * scale, 6 * scale, 6 * scale]); g.save(); g.clip(); for (let y = 0; y < tall; y += tile.height / k) g.drawImage(tile, 0, 0, tile.width, tile.height, -wide / 2, top + y, wide, tile.height / k + 0.5);
    const lit = g.createLinearGradient(0, top, 0, top + tall); [[0, 'rgba(255,255,255,.14)'], [0.12, 'rgba(255,255,255,0)'], [0.62, 'rgba(0,0,0,0)'], [0.86, 'rgba(255,255,255,.16)'], [1, 'rgba(0,0,0,.6)']].forEach(([o, c]) => lit.addColorStop(o, c)); g.fillStyle = lit; g.fillRect(-wide / 2, top, wide, tall); g.restore();
    g.strokeStyle = theme === 'dark' ? 'rgba(225,228,235,.75)' : 'rgba(176,181,192,.8)'; g.lineWidth = 1.1 * scale; g.setLineDash([2.6 * scale, 1.7 * scale]); const x = wide * 0.34, a = top + 4 * scale, b = top + 18 * scale; g.beginPath(); g.rect(-x, a, 2 * x, b - a); g.moveTo(-x, a); g.lineTo(x, b); g.moveTo(x, a); g.lineTo(-x, b); g.stroke(); g.setLineDash([]);
  }

  return {
    ready,
    whenReady: (run) => { for (const i of [weave, hook]) if (!i.complete) i.addEventListener('load', run, { once: true }); },
    resize(width, height) { ratio = Math.min(2, window.devicePixelRatio || 1); w = width; h = height; for (const c of [front, wall]) { const r = c === wall ? 0.5 : ratio; c.width = Math.round(w * r); c.height = Math.round(h * r); } },
    draw(s, scale) {
      if (!ready() || !w) return;
      const theme = currentTheme(), tile = (tiles[theme] ||= cloth(theme)), L = trace(s.left, SLICE * scale), R = trace(s.right, SLICE * scale), slack = (nodes) => { let d = 0; for (let i = 1; i < nodes.length; i++) d += Math.hypot(nodes[i].x - nodes[i - 1].x, nodes[i].y - nodes[i - 1].y); return Math.max(0, Math.min(0.5, 1 - Math.hypot(nodes[0].x - s.jx, nodes[0].y - s.jy) / (d || 1))); };
      g.setTransform(ratio, 0, 0, ratio, 0, 0); g.clearRect(0, 0, w, h);
      strap(R, 1, tile, scale, slack(s.right), theme); strap(L, -1, tile, scale, slack(s.left), theme);
      g.save(); g.translate(s.jx, s.jy); g.rotate(s.clip); const high = (CLIP + 7) * scale, wideHook = (high * hook.naturalWidth) / hook.naturalHeight; g.drawImage(hook, -wideHook / 2, -1.5 * scale, wideHook, high); sewn(tile, scale, theme); g.restore();
      // Ombre sur le mur : même silhouette, décalée et floutée par la feuille de style
      m.setTransform(0.5, 0, 0, 0.5, 0, 0); m.clearRect(0, 0, w, h); m.lineWidth = WIDTH * scale * 0.86; m.lineJoin = 'round'; m.strokeStyle = '#000';
      for (const path of [L, R]) { m.beginPath(); path.forEach((p, i) => { if (i % 4 === 0) m[i ? 'lineTo' : 'moveTo'](p.x, p.y); }); m.lineTo(s.jx, s.jy); m.stroke(); }
      m.lineWidth = 13 * scale; m.beginPath(); m.moveTo(s.jx, s.jy); m.lineTo(s.x, s.y); m.stroke();
    },
  };
}
