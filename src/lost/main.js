import '@fontsource-variable/inter';
import './style.css';
import { createPlanet } from './planet';
import { stay } from '../origin';
import { createHat, createPaper, fit, isChristmas, preload } from '../festive';

/* Page 404. On cherche la page à travers le temps, la planète change d'époque toute seule. */
const BASE = import.meta.env.BASE_URL, $ = (id) => document.getElementById(id);
const TEXT = {
  fr: {
    title: 'Page introuvable | Taha Mesbahi', head: '404. Page introuvable.', home: 'Retour au portfolio', other: 'Portfolio in English', slider: 'Remonter le temps', planet: 'Planète, touchez-la pour la faire tourner',
    eras: [
      ['Il y a 4,5 milliards d’années', 'De la lave partout. Et déjà pas de page à cette adresse.'],
      ['Il y a 4 milliards d’années', 'Il pleut depuis des millions d’années. Le serveur a pris l’eau.'],
      ['Il y a 700 millions d’années', 'La Terre entière a gelé. La page aussi, visiblement.'],
      ['Il y a 66 millions d’années', 'Un astéroïde arrive. Les dinosaures n’avaient pas fait de sauvegarde.'],
      ['1969', 'On a marché sur la Lune. Sur cette page, jamais.'],
      ['1991', 'Le premier site web est en ligne. Cette page manquait déjà.'],
      ['Aujourd’hui', '8 milliards d’habitants, et pas un seul n’a trouvé cette page.'],
      ['Dans 5 milliards d’années', 'Le Soleil a tout grillé. La page est toujours en cours de développement.'],
    ],
    xmas: 'Même le Père Noël n’a pas trouvé cette page. Et lui, il a toutes les adresses.', party: 'Nouvelle année, même erreur 404. Bonnes fêtes quand même !',
    pokes: ['Aïe.', 'Doucement, il y a du monde dessus.', '8 milliards de personnes ont le tournis.', 'Les pingouins ont glissé.', 'Vous venez d’annuler la gravité à Rouen.', 'La page n’est pas en dessous non plus.', 'Bon. Le bouton « Retour » marche très bien, lui.'],
  },
  en: {
    title: 'Page not found | Taha Mesbahi', head: '404. Page not found.', home: 'Back to the portfolio', other: 'Portfolio en français', slider: 'Travel through time', planet: 'Planet, touch it to make it spin',
    eras: [
      ['4.5 billion years ago', 'Lava everywhere. And already no page at this address.'],
      ['4 billion years ago', 'It has been raining for millions of years. The server got wet.'],
      ['700 million years ago', 'The whole Earth froze. So did this page, apparently.'],
      ['66 million years ago', 'An asteroid is coming. The dinosaurs had no backup.'],
      ['1969', 'One small step on the Moon. Not a single one on this page.'],
      ['1991', 'The first website goes live. This page was already missing.'],
      ['Today', '8 billion people, and not one of them has found this page.'],
      ['In 5 billion years', 'The Sun has burnt everything. This page is still under construction.'],
    ],
    xmas: 'Even Santa could not find this page. And he has everyone’s address.', party: 'New year, same 404. Happy holidays anyway!',
    pokes: ['Ouch.', 'Easy, there are people on it.', '8 billion people are now dizzy.', 'The penguins slipped.', 'You just cancelled gravity in Rouen.', 'The page is not underneath either.', 'Fine. The “Back” button works great, by the way.'],
  },
};
stay();
let saved = null; try { saved = localStorage.getItem('tm_lang'); } catch { /* navigation privée */ }
const lang = location.pathname.startsWith(`${BASE}fr/`) || (saved || navigator.language || '').toLowerCase().startsWith('fr') ? 'fr' : 'en', t = TEXT[lang], still = matchMedia('(prefers-reduced-motion: reduce)').matches, now = new Date(), festive = isChristmas(now), TODAY = 6, LAST = t.eras.length - 1;
if (festive) t.eras[TODAY][1] = now.getMonth() === 11 && now.getDate() < 26 ? t.xmas : t.party;

document.documentElement.lang = lang; document.title = t.title; document.querySelector('h1 .sr').textContent = t.head;
Object.assign($('home'), { textContent: t.home, href: lang === 'fr' ? `${BASE}fr/` : BASE }); Object.assign($('other'), { textContent: t.other, href: lang === 'fr' ? BASE : `${BASE}fr/`, lang: lang === 'fr' ? 'en' : 'fr' });
const say = (el, text) => { if (el.textContent === text) return; el.textContent = text; el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); };
const theme = () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => { let own = null; try { own = localStorage.getItem('tm_theme'); } catch { /* navigation privée */ } if (!own) { document.documentElement.dataset.theme = e.matches ? 'dark' : 'light'; paint(); } });

// ---------- Noël ----------
if (festive) { document.documentElement.classList.add('noel'); preload(); }
let decor = null;
/** Bonnet sur la planète et confettis. Hors Noël, seulement les confettis lancés en touchant la planète. */
function startDecor() {
  if (decor) return decor;
  const hat = festive ? createHat() : null, paper = createPaper({ rate: festive ? 14 : 0 }), sheet = $('paper'); let frame = 0, last = performance.now(), y = -3.2, v = 0, landed = false, wait = 0.5;
  const view = () => { const b = $('planet').getBoundingClientRect(), d = b.width / 1.16, x = b.left + b.width / 2, top = b.top + b.height / 2 - d / 2; return { d, x, y: top + d * 0.115, unit: d * 0.5, far: 10, last: d * 0.5 }; };
  const run = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const { ctx, w, h } = fit(sheet), c = view(); paper.step(dt, c, w, h); paper.draw(ctx, c, w, h, false);
    if (hat?.ready()) {
      wait -= dt; if (still) { y = 0; landed = true; }
      if (!landed && wait < 0) { v += 10 * dt; y += v * dt; if (y >= 0) { y = 0; landed = true; hat.kick(-3.2, v * 0.4); paper.burst(0, -0.9, 0.1, 65, 8); } }
      hat.step(dt, landed ? 0.1 * Math.sin(now / 700) + Math.max(-0.3, Math.min(0.3, (speed - 0.22) * -0.05)) : 0.3); hat.draw(ctx, c.x - c.d * 0.035, c.y + y * c.unit, c.d * 0.305, -0.17);
    }
    paper.draw(ctx, c, w, h, true); if (!still) frame = requestAnimationFrame(run);
  };
  if (still) hat?.whenReady.then(() => { run(performance.now()); addEventListener('resize', () => run(performance.now())); }); else frame = requestAnimationFrame(run);
  document.addEventListener('visibilitychange', () => { if (still) return; cancelAnimationFrame(frame); if (!document.hidden) { last = performance.now(); frame = requestAnimationFrame(run); } });
  decor = { burst(px, py, n) { const c = view(); paper.burst((px - c.x) / c.unit, (py - c.y) / c.unit, 1, n, 6); } }; return decor;
}
if (festive) startDecor();

// ---------- Planète ----------
const globe = $('planet'), time = $('time'), ruler = $('ruler'); let planet = null; try { planet = createPlanet(globe, BASE); } catch (e) { console.warn(e); }
let from = 0, to = 0, mixing = 1, spin = -0.5, speed = 0.22, tilt = 0.12, frame = 0, last = 0, clock = 0, hold = 0, drag = null, pokes = 0, slow = 0, place = 0, touched = false;

function show(i) {
  if (i === to) return; from = mixing > 0.5 ? to : from; to = i; mixing = still ? 1 : 0; if (!still) speed += 7;
  say($('when'), t.eras[i][0]); say($('joke'), t.eras[i][1]); time.setAttribute('aria-valuetext', t.eras[i][0]); hold = 0;
}
function drawRuler() {
  const k = Math.min(2, devicePixelRatio || 1), w = ruler.clientWidth, h = ruler.clientHeight, c = ruler.getContext('2d'), N = LAST * 8; if (!w) return;
  if (ruler.width !== Math.round(w * k)) { ruler.width = Math.round(w * k); ruler.height = Math.round(h * k); } c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h); const rgb = getComputedStyle(document.documentElement).getPropertyValue('--tick');
  for (let i = 0; i <= N; i++) { const e = i / 8, near = Math.exp(-((e - place) ** 2) * 9), big = i % 8 === 0, high = 7 + (big ? 7 : 0) + near * 26, x = 3 + (i / N) * (w - 6); c.fillStyle = `rgb(${rgb} / ${0.2 + (big ? 0.18 : 0) + near * 0.75})`; c.beginPath(); c.roundRect(x - 1, h - 6 - high, near > 0.5 ? 2.6 : 1.8, high, 1); c.fill(); }
}
function paint() { const dark = theme() === 'dark' ? 1 : 0; planet?.draw({ spin, time: clock, from, to, mixing, dark, blur: still ? 0 : Math.max(-0.5, Math.min(0.5, Math.abs(speed) > 1.4 ? speed * 0.035 : 0)), tilt }); drawRuler(); }
function tick(at) {
  const gap = at - last, dt = Math.min(0.05, gap / 1000 || 0.016); last = at; slow = gap > 28 ? slow + 1 : Math.max(0, slow - 0.5); if (slow > 14) { slow = 0; planet.lighten(); }
  clock += dt; hold += dt;
  if (!drag) { speed += (0.22 - speed) * Math.min(1, dt * 2.2); spin += speed * dt; tilt += (0.12 - tilt) * Math.min(1, dt * 2); }
  if (mixing < 1) mixing = Math.min(1, mixing + dt / 1.15);
  if (hold > (to === TODAY ? 8 : 4.6) && !drag && !touched) show(to === LAST ? 0 : to + 1);
  place += ((touched ? Number(time.value) : to) - place) * Math.min(1, dt * 7); if (!touched) time.value = place;
  paint(); frame = requestAnimationFrame(tick);
}
if (planet) {
  document.documentElement.classList.add('on'); document.querySelector('.ruler').hidden = false; time.setAttribute('aria-label', t.slider); time.max = LAST;
  // On ouvre sur aujourd'hui, puis la visite commence au début
  to = from = TODAY; place = TODAY; time.value = TODAY; $('when').textContent = t.eras[TODAY][0]; $('joke').textContent = t.eras[TODAY][1]; time.setAttribute('aria-valuetext', t.eras[TODAY][0]);
  let idle; time.addEventListener('input', () => { touched = true; show(Math.round(Number(time.value))); if (still) { place = Number(time.value); paint(); } clearTimeout(idle); idle = setTimeout(() => { touched = false; hold = 0; }, 6000); });
  time.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); time.value = Math.max(0, Math.min(LAST, Math.round(Number(time.value)) + d)); time.dispatchEvent(new Event('input')); });
  globe.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, far: 0 }; globe.setPointerCapture(e.pointerId); });
  globe.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.far += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; const k = 2.4 / globe.clientWidth; spin += dx * k; speed = Math.max(-9, Math.min(9, dx * k * 45)); tilt = Math.max(-0.9, Math.min(0.9, tilt + dy * k)); if (still) paint(); });
  const end = (e) => {
    if (!drag) return; const tap = e.type === 'pointerup' && drag.far < 8; drag = null; if (!tap) return;
    speed += 9; say($('joke'), t.pokes[Math.min(pokes, t.pokes.length - 1)]); pokes += 1; hold = Math.min(hold, 0.6);
    if (pokes % 3 === 0 || festive) startDecor().burst(e.clientX, e.clientY, 90);
  };
  globe.addEventListener('pointerup', end); globe.addEventListener('pointercancel', end);
  planet.ready.then(() => { if (still) { paint(); return; } last = performance.now(); frame = requestAnimationFrame(tick); });
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(frame); if (!document.hidden && !still) { last = performance.now(); frame = requestAnimationFrame(tick); } });
  addEventListener('resize', () => { if (still) paint(); });
}
