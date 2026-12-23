/*
  Décor de Noël : du 1er décembre au 2 janvier inclus, chaque année, à la date de l'appareil du visiteur.
  Le bonnet et les confettis sont des images de synthèse calculées avec Blender (public/noel) :
  treize positions de la pointe du bonnet, et sept sortes de confettis sur un tour complet.
*/
export const isChristmas = (now = new Date()) => now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 2);

const base = `${import.meta.env?.BASE_URL || '/'}noel/`;
const load = (name) => { const img = new Image(); img.decoding = 'async'; img.src = base + name; return { img, ready: img.decode().then(() => img) }; };
const art = {}, file = (name) => (art[name] ||= load(name));
/** À appeler tôt : le décor doit être prêt quand le robot apparaît. */
export const preload = () => { file('bonnet.webp'); file('confettis.webp'); };

// ---------- Bonnet ----------
// Planche de 13 vues, 4 par ligne. Une unité = le rayon du bourrelet. Le centre du bourrelet est en (CX, CY) dans chaque vue.
const COLS = 4, VIEWS = 13, FW = 704, FH = 544, UNIT = FW / 4.1, CX = FW / 2 - 0.42 * UNIT, CY = FH / 2 + 0.72 * UNIT, MAX = 0.36;

export function createHat() {
  const hat = file('bonnet.webp'); let img = null, tail = 0, speed = 0, squash = 0, press = 0; hat.ready.then((i) => { img = i; }).catch(() => {});
  return {
    ready: () => Boolean(img), whenReady: hat.ready,
    /** Donne un élan à la pointe, et tasse le tissu si le bonnet vient de se poser. */
    kick(v, flat = 0) { speed += v; press += flat; },
    step(dt, pull = 0) {
      for (let k = 0; k < 2; k++) { const h = dt / 2; speed += ((pull - tail) * 62 - speed * 3.1) * h; tail += speed * h; press += (-squash * 420 - press * 17) * h; squash += press * h; }
      if (Math.abs(tail) > MAX) { tail = Math.sign(tail) * MAX; speed *= -0.3; }
    },
    /** (x, y) : centre du bourrelet. `unit` : son rayon en pixels. */
    draw(ctx, x, y, unit, angle = 0) {
      if (!img) return; const i = Math.max(0, Math.min(VIEWS - 1, Math.round(((tail + MAX) / (2 * MAX)) * (VIEWS - 1)))), s = unit / UNIT;
      ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(s * (1 + squash * 0.45), s * (1 - squash)); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, (i % COLS) * FW, ((i / COLS) | 0) * FH, FW, FH, -CX, -CY, FW, FH); ctx.restore();
    },
  };
}

// ---------- Confettis ----------
const KINDS = 7, STEPS = 18, CELL = 104, rnd = (a, b) => a + Math.random() * (b - a);
// Or, rouge, vert, argent, bleu, ruban rouge, serpentin bleu
const MIX = [0, 0, 1, 1, 2, 3, 4, 4, 4, 5, 6];

/**
 * Confettis dans un espace en trois dimensions. Une unité = la largeur de la tête du robot.
 * `view` décrit la caméra : { x, y } position à l'écran de l'origine, `unit` pixels par unité à cette distance, `far` distance de la caméra.
 * Ce qui est loin de l'origine devient flou, comme avec un vrai objectif.
 */
export function createPaper({ rate = 60 } = {}) {
  const paper = file('confettis.webp'); let soft = null, bits = [], due = 0; const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  paper.ready.then((img) => {
    // Trois niveaux de netteté : une image réduite puis agrandie est naturellement floue
    soft = [1, 0.2, 0.1].map((k) => { if (k === 1) return { img, k }; const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, c.width, c.height); return { img: c, k }; });
  }).catch(() => {});
  const bit = (x, y, z, vx, vy, vz) => ({ x, y, z, vx, vy, vz, kind: MIX[(Math.random() * MIX.length) | 0], size: rnd(0.15, 0.25), turn: rnd(0, STEPS), spin: rnd(12, 34) * (Math.random() < 0.5 ? -1 : 1), a: rnd(0, 6.3), va: rnd(-2.2, 2.2), sway: rnd(0, 6.3), drag: rnd(1.5, 2.6) });
  return {
    burst(x, y, z = 0, n = 90, force = 5.5) { if (still) return; for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), up = rnd(-0.2, 1), r = Math.sqrt(1 - Math.min(1, up * up)), v = rnd(0.35, 1) * force; bits.push(bit(x, y, z, Math.cos(a) * r * v, -up * v * 1.15, Math.sin(a) * r * v)); } },
    step(dt, view, w, h) {
      if (still) return; const half = w / 2 / view.last + 1, top = -view.y / view.last - 1.2;
      due += rate * Math.min(2, half / 5) * dt;
      while (due > 1) { due -= 1; const z = rnd(-3, 6.5), x = rnd(-half, half); bits.push(bit(z < 0.4 && Math.abs(x) < 1.6 ? x + Math.sign(x || 1) * 1.8 : x, top - rnd(0, 0.8), z, rnd(-0.2, 0.2), rnd(1, 1.6), 0)); }
      const low = (h - view.y) / view.last + 1.5;
      for (const b of bits) {
        // Le papier plane : il freine vite, glisse de côté et accélère quand il est de profil
        const flat = Math.abs(Math.cos((b.turn / STEPS) * Math.PI * 2)); b.vy += (4.6 - b.vy * b.drag * (1.2 + flat * 1.5)) * dt; b.vx -= b.vx * b.drag * 0.8 * dt; b.vz -= b.vz * b.drag * 0.8 * dt; b.sway += dt * 2.4;
        b.x += (b.vx + Math.sin(b.sway) * 0.34) * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.turn = (b.turn + b.spin * dt + STEPS * 4) % STEPS; b.a += b.va * dt;
      }
      bits = bits.filter((b) => b.y < low); if (bits.length > 620) bits.splice(0, bits.length - 620);
    },
    /** `front` : seulement ce qui passe devant le bonnet, ou seulement ce qui est derrière. */
    draw(ctx, view, w, h, front) {
      if (!soft) return; const focal = view.unit * view.far, ox = (view.x - w / 2) / view.unit, oy = (view.y - h / 2) / view.unit; ctx.imageSmoothingQuality = 'medium';
      for (const b of bits) {
        if ((b.z > 0.45) !== front) continue; const d = view.far - b.z; if (d < 0.7) continue;
        const s = focal / d, x = w / 2 + (b.x + ox) * s, y = h / 2 + (b.y + oy) * s, px = b.size * s; if (x < -px || x > w + px || y < -px || y > h + px) continue;
        const blur = Math.abs(1 / d - 1 / view.far) * view.far, sheet = soft[blur < 0.5 ? 0 : blur < 1.6 ? 1 : 2], c = CELL * sheet.k;
        ctx.save(); ctx.translate(x, y); ctx.rotate(b.a); ctx.globalAlpha = (blur < 1.6 ? 1 : 0.82) * Math.min(1, (d - 0.7) * 2); ctx.drawImage(sheet.img, (b.turn | 0) * c, b.kind * c, c, c, -px, -px, px * 2, px * 2); ctx.restore();
      }
    },
  };
}

/** Règle un canvas à la taille de l'écran, sans dépasser deux points par pixel. */
export function fit(canvas) {
  const k = Math.min(2, window.devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) { canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); }
  const ctx = canvas.getContext('2d'); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, w, h); return { ctx, w, h };
}
