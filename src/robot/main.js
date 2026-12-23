/*
  Le robot de l'écran de chargement pendant les fêtes. Il suit le curseur, et son bonnet suit sa tête.
  La scène est copiée à côté du site à chaque publication (scripts/robot.mjs). On la démarre ici pour connaître, à chaque image, la position exacte de la tête.
  Cette page est ouverte dans un cadre isolé (sandbox) : le moteur extérieur n'a accès ni au site, ni à ses données.
  Si quoi que ce soit échoue, le site revient au robot d'origine.
*/
import { createPaper, fit } from '../festive';
import { createHat, times } from './hat';
import { FIT } from './fit';
import { SCENE, unpack } from './scene';

const $ = (id) => document.getElementById(id), tell = (word) => window.parent !== window && window.parent.postMessage(`robot:${word}`, '*');
tell('la');
// Avec #journal dans l'adresse, chaque étape est racontée à la page qui contient le cadre
const note = (text) => { if (location.hash === '#journal') tell(`note ${text}`); };
if (location.hash === '#journal') { addEventListener('error', (e) => note(`erreur ${e.message} ${e.filename?.slice(-30)}:${e.lineno}`)); addEventListener('unhandledrejection', (e) => note(`rejet ${e.reason?.stack || e.reason}`)); for (const k of ['error', 'warn']) { const own = console[k]; console[k] = (...a) => { note(`${k} ${a.map((x) => x?.stack || x?.message || String(x)).join(' ').slice(0, 400)}`); own(...a); }; } }
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, light = matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4;
const shift = (x, y, z, sx = 1, sy = sx, sz = sx) => new Float32Array([sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, x, y, z, 1]), roll = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };

// Le moteur lit la mémoire du navigateur au démarrage. Le cadre isolé n'y a pas droit : on lui en donne une vide, oubliée à la fermeture
for (const name of ['localStorage', 'sessionStorage']) {
  try { void window[name]; } catch { const kept = new Map(); Object.defineProperty(window, name, { configurable: true, value: { getItem: (k) => (kept.has(k) ? kept.get(k) : null), setItem: (k, v) => { kept.set(k, String(v)); }, removeItem: (k) => { kept.delete(k); }, clear: () => kept.clear(), key: (i) => [...kept.keys()][i] ?? null, get length() { return kept.size; } } }); }
}

// Notre copie de la scène d'abord. Safari refuse de lire la page de Spline, elle ne sert que de secours
async function scene() {
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}robot/scene.bin`); if (!r.ok) throw new Error(`copie : ${r.status}`);
    const file = new Uint8Array(await r.arrayBuffer()), cut = 1 + file[0], engine = new TextDecoder().decode(file.subarray(1, cut)); if (!/^https:\/\/unpkg\.com\/@splinetool\/runtime@[\d.]+\/build\/runtime\.js$/.test(engine)) throw new Error('copie illisible');
    note(`copie de la scène lue : ${file.length}`); return { engine, data: file.slice(cut) };
  } catch (error) {
    note(`copie ratée : ${error}`); const r = await fetch(SCENE, { cache: 'no-store' }); if (!r.ok) throw new Error(`scène : ${r.status}`);
    const found = unpack(await r.text()); note(`scène lue chez Spline : ${found.data.length}`); return found;
  }
}

async function load() {
  const { engine, data } = await scene(), { Application } = await import(/* @vite-ignore */ engine); note(`moteur lu : ${typeof Application}`);
  return { app: new Application($('scene')), data: data.buffer };
}

function dress(app) {
  const skull = app._scene.getObjectByName('Head 2'), shape = skull.geometry;
  const inverse = times(times(roll(-FIT.lean), shift(0, 0, 0, 1 / FIT.size)), shift(...FIT.at.map((v) => -v))), hat = createHat({ head: { position: shape.attributes.position.array, index: Uint32Array.from(shape.index.array) }, fitting: inverse, light });
  const paper = createPaper({ rate: 46 }), begun = performance.now(), UP = 2.14; // une largeur de tête, en rayons de bourrelet
  // Le bonnet est-il vraiment dessiné, puis vraiment recopié ?
  const inspect = (box, w, h) => { try { const gl = hat.canvas.getContext('webgl2'), n = hat.canvas.width, px = new Uint8Array(n * n * 4), full = (d) => { let c = 0; for (let i = 3; i < d.length; i += 4) c += d[i] > 0; return Math.round((c / (d.length / 4)) * 100); }; gl.readPixels(0, 0, n, n, gl.RGBA, gl.UNSIGNED_BYTE, px); const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.drawImage(hat.canvas, 0, 0, 64, 64); note(`bonnet : ${n} px, dessiné ${full(px)} %, recopié ${full(g.getImageData(0, 0, 64, 64).data)} %, erreur ${gl.getError()}, perdu ${gl.isContextLost()}, place ${[box.x, box.y, box.size, w, h, lift, share, pace].map((v) => Math.round(v * 100) / 100).join(' ')}`); } catch (e) { note(`contrôle ${e}`); } };
  let checks = 0, last = begun, lift = 4.2, speed = 0, lean = 0.5, tilt = 0, hits = 0, landed = still, squash = 0, press = 0, pace = 16, frames = 0, share = 1; if (still) { lift = 0; lean = FIT.lean; }

  return (now) => {
    // Sur un appareil lent, moins de poils plutôt que des saccades
    pace += (Math.min(120, now - last) - pace) * 0.08; if (++frames > 24 && pace > 30 && share > 0.35) { share *= 0.7; frames = 0; }
    const gap = Math.min(0.5, Math.max(0.001, (now - last) / 1000)), dt = Math.min(0.05, gap); last = now; const { ctx, w, h } = fit($('decor')), scale = $('decor').width / w;
    const eye = app._camera.matrixWorldInverse.elements, lens = app._camera.projectionMatrix.elements, H = skull.matrixWorld.elements, size = Math.hypot(H[0], H[1], H[2]);
    const seen = (p) => { const m = times(lens, eye), q = [0, 1, 3].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]); return { x: (q[0] / q[2] * 0.5 + 0.5) * w, y: (0.5 - (q[1] / q[2]) * 0.5) * h, k: (lens[5] * h) / 2 / q[2] }; };

    // Le bonnet tombe dès que le robot est là, rebondit à peine et se tasse. Calculé en temps réel, même si l'affichage est lent
    const steps = Math.max(1, Math.ceil(gap / 0.008)), k = gap / steps;
    for (let i = 0; i < steps; i++) {
      if (!landed && now - begun > 60) {
        speed += 34 * k; lift -= speed * k;
        if (lift <= 0) { lift = 0; press += speed * 0.2; if (!hits) { paper.burst(0, -0.9, 0.1, 85, 8.5); tilt -= 2.2; } hits += 1; speed *= -0.16; if (hits > 2) { landed = true; speed = 0; } }
      }
      if (hits) { tilt += ((FIT.lean - lean) * 90 - tilt * 9) * k; lean += tilt * k; }
      press += (-squash * 420 - press * 17) * k; squash += press * k;
    }

    // Le bonnet est attaché à la tête : même rotation, même recul de caméra
    const fitted = times(times(shift(...FIT.at), roll(lean)), shift(0, 0, 0, FIT.size * (1 + squash * 0.4), FIT.size * (1 - squash), FIT.size * (1 + squash * 0.4))), model = times(shift(0, lift * FIT.size * size, 0), times(H, fitted));
    const middle = seen([0, 1, 2].map((r) => model[r] * 0.22 + model[4 + r] * 0.6 + model[8 + r] * 0.1 + model[12 + r])), unit = FIT.size * size * middle.k, box = { x: middle.x, y: middle.y, size: unit * 5.4 };
    // Les confettis, eux, ne tournent pas avec la tête
    const base = seen([H[12], H[13] + FIT.at[1] * size, H[14]]), view = { x: base.x, y: base.y, unit: unit * UP, far: (1.55 * h) / (unit * UP), last: 0.155 * h };
    paper.step(dt, view, w, h); paper.draw(ctx, view, w, h, false);
    if (hat && box.y + box.size / 2 > 0) ctx.drawImage(hat.draw({ dt, model, view: eye, lens, lift, press: Math.max(0, 1 - lift * 1.6), box, w, h, scale, share }), box.x - box.size / 2, box.y - box.size / 2, box.size, box.size);
    if (location.hash === '#journal' && now - begun > 1500 * (checks + 1) && checks < 3) { checks++; if (hat) inspect(box, w, h); else note('pas de bonnet : WebGL 2 refusé'); }
    paper.draw(ctx, view, w, h, true);
  };
}

// Dans une fonction, jamais au premier niveau du fichier : sinon Safari peut figer la page quand le cadre est retiré pendant le téléchargement
async function start() {
  try {
    const { app, data } = await load(); let after = null, drawn = 0; const paint = app.render;
    // Le décor est dessiné juste après le robot, dans la même image : le bonnet n'a jamais de retard
    app.render = (t) => { paint(t); if (after) { drawn = performance.now(); after(drawn); } };
    await app.start(data); note('robot démarré'); after = dress(app); note('bonnet préparé'); tell('pret');
    const guard = () => { const now = performance.now(); if (now - drawn > 60) { drawn = now; after(now); } requestAnimationFrame(guard); }; requestAnimationFrame(guard);
  } catch (error) { console.warn(error); note(`panne ${error?.stack || error}`); tell('panne'); }
}
start();
