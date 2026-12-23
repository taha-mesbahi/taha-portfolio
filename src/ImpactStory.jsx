import React, { useEffect, useRef } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';

/*
  L'accueil et les chiffres clés partagent un seul nuage de 700 points.
  En défilant, les mêmes points se rangent autrement pour chaque chiffre :
  700 dépanneurs, 6 restaurants, 100 erreurs dont 20 restantes, 128 experts dont 43 chargés.
*/

const STORY = {
  fr: {
    hint: 'Faites défiler : ces 700 points vont se ranger.',
    label: 'Chiffres clés',
    steps: [
      { from: 0, to: 700, suffix: '+', title: 'dépanneurs dans le réseau', text: 'Une plateforme qui répartit les demandes et diffuse les alertes SOS en temps réel, sur Google Cloud.', where: 'Jdepann&Go, 2026', legend: 'Un point, un dépanneur partenaire. L’onde, une alerte SOS.' },
      { from: 0, to: 6, title: 'restaurants sur un même système', text: 'Caisses et bornes Android, écrans de cuisine, commande web et tableaux de bord.', where: 'MS Food, 2025 à 2026', legend: 'Un groupe de points, un restaurant.' },
      { from: 0, to: 80, prefix: '−', suffix: ' %', title: 'd’erreurs sur des lignes de moteurs électriques', text: 'Grâce à des tableaux de bord en temps réel, avec un gain de rapidité de 37\u00a0%.', where: 'Ampere, groupe Renault, 2023 à 2025', legend: 'Un point, une erreur. Sur 100, il en reste 20.' },
      { from: 16.3, to: 6.2, decimals: 1, suffix: ' Gio', title: 'pour un modèle d’IA de 30 milliards de paramètres', text: 'Au lieu de 16,3 Gio. Le prix à payer est la vitesse : 27 tokens par seconde au lieu de 113.', where: 'Silex, open source, 2026', legend: 'Un point, un expert du modèle : 43 chargés sur 128.' },
    ],
  },
  en: {
    hint: 'Scroll: these 700 dots are about to fall into place.',
    label: 'Key numbers',
    steps: [
      { from: 0, to: 700, suffix: '+', title: 'recovery drivers in the network', text: 'A platform that dispatches requests and broadcasts SOS alerts in real time, on Google Cloud.', where: 'Jdepann&Go, 2026', legend: 'One dot, one partner driver. The wave is an SOS alert.' },
      { from: 0, to: 6, title: 'restaurants on one system', text: 'Android tills and kiosks, kitchen screens, web ordering and dashboards.', where: 'MS Food, 2025 to 2026', legend: 'One cluster of dots, one restaurant.' },
      { from: 0, to: 80, prefix: '−', suffix: '%', title: 'errors on electric motor lines', text: 'With real-time dashboards, and a 37% gain in speed.', where: 'Ampere, Renault Group, 2023 to 2025', legend: 'One dot, one error. Out of 100, 20 are left.' },
      { from: 16.3, to: 6.2, decimals: 1, suffix: ' GiB', title: 'to run a 30-billion-parameter AI model', text: 'Instead of 16.3 GiB. The cost is speed: 27 tokens per second instead of 113.', where: 'Silex, open source, 2026', legend: 'One dot, one expert in the model: 43 loaded out of 128.' },
    ],
  },
};

const N = 700;
const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

// Hasard reproductible : la scène est identique à chaque visite
function randomizer(seed) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const shuffled = (n, rnd) => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Calcule, pour une taille de scène, la place de chaque point à chaque étape. */
function buildLayouts(w, fullHeight, top) {
  const rnd = randomizer(7);
  const h = fullHeight - top; // `top` : place prise par le menu sur mobile
  const cx = w / 2, cy = top + h / 2, R = Math.min(w, h) * (top ? 0.47 : 0.41);
  const layer = () => ({ x: new Float32Array(N), y: new Float32Array(N), r: new Float32Array(N), a: new Float32Array(N), lit: new Float32Array(N) });
  const small = Math.max(1.5, R / 105);

  const cloud = layer(), disc = layer(), groups = layer();
  for (let i = 0; i < N; i++) {
    const far = Math.sqrt(-2 * Math.log(1 - rnd() * 0.985)) * 0.36, angle = rnd() * TAU;
    cloud.x[i] = cx + Math.cos(angle) * far * w * 0.56; cloud.y[i] = cy + Math.sin(angle) * far * h * 0.56;
    cloud.r[i] = small * (0.6 + rnd() * 1.1); cloud.a[i] = 0.25 + rnd() * 0.7; cloud.lit[i] = 1;
    const d = R * Math.sqrt((i + 0.5) / N), t = i * GOLDEN;
    disc.x[i] = cx + Math.cos(t) * d; disc.y[i] = cy + Math.sin(t) * d; disc.r[i] = small * 1.15; disc.a[i] = 0.9; disc.lit[i] = 1;
  }

  // Le disque se coupe en six parts, qui s'écartent en six restaurants
  const byAngle = Array.from({ length: N }, (_, i) => i).sort((a, b) => ((a * GOLDEN) % TAU) - ((b * GOLDEN) % TAU));
  byAngle.forEach((i, k) => {
    const g = Math.min(5, Math.floor((k * 6) / N)), n = N / 6, m = k - Math.ceil(g * n);
    const dir = ((g + 0.5) / 6) * TAU, d = R * 0.27 * Math.sqrt((Math.max(0, m) + 0.5) / n), t = m * GOLDEN;
    groups.x[i] = cx + Math.cos(dir) * R * 0.72 + Math.cos(t) * d; groups.y[i] = cy + Math.sin(dir) * R * 0.72 + Math.sin(t) * d;
    groups.r[i] = small * 1.05; groups.a[i] = 0.95; groups.lit[i] = 1;
  });

  // Grille : les points choisis se placent, les autres s'effacent sur place
  const order = shuffled(N, rnd);
  const grid = (from, count, cols) => {
    const out = layer(); out.x.set(from.x); out.y.set(from.y); out.r.set(from.r);
    const rows = Math.ceil(count / cols), gap = Math.min((w * 0.84) / cols, (h * 0.78) / rows, (R * 2.1) / cols);
    const picked = order.slice(0, count).sort((a, b) => from.y[a] - from.y[b]);
    const cells = [];
    for (let row = 0; row < rows; row++) picked.slice(row * cols, (row + 1) * cols).sort((a, b) => from.x[a] - from.x[b]).forEach((i, col) => {
      out.x[i] = cx + (col - (cols - 1) / 2) * gap; out.y[i] = cy + (row - (rows - 1) / 2) * gap; out.r[i] = gap * 0.3; out.a[i] = 1; out.lit[i] = 1; cells.push(i);
    });
    return { out, cells };
  };
  const keep = (from, cells, count, offAlpha, offScale) => {
    const out = layer(); for (const k of ['x', 'y', 'r', 'a', 'lit']) out[k].set(from[k]);
    shuffled(cells.length, rnd).slice(count).forEach((c) => { const i = cells[c]; out.lit[i] = 0; out.a[i] = offAlpha; out.r[i] *= offScale; });
    return out;
  };
  const errors = grid(groups, 100, 10), experts = grid(errors.out, 128, 16);
  const fewErrors = keep(errors.out, errors.cells, 20, 0.3, 0.45), fewExperts = keep(experts.out, experts.cells, 43, 0.45, 1);

  // Étape de défilement (0 = accueil, 1 à 4 = chiffres) et disposition associée
  const keys = [[0.05, cloud], [0.8, disc], [1.25, disc], [1.8, groups], [2.2, groups], [2.65, errors.out], [2.8, errors.out], [3.0, fewErrors], [3.25, fewErrors], [3.65, experts.out], [3.8, experts.out], [4.0, fewExperts]];
  const delay = Float32Array.from({ length: N }, () => rnd() * 0.35), phase = Float32Array.from({ length: N }, () => rnd() * TAU);
  return { keys, delay, phase, cx, cy, R };
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (v) => Math.max(0, Math.min(1, v));

function draw(ctx, L, step, time, still) {
  let k = 0;
  while (k < L.keys.length - 1 && step >= L.keys[k + 1][0]) k++;
  const [s0, A] = L.keys[k], [s1, B] = L.keys[Math.min(k + 1, L.keys.length - 1)];
  const raw = s1 > s0 ? clamp((step - s0) / (s1 - s0)) : 0;
  const loose = still ? 0 : clamp(1 - step * 1.4);
  const alert = still ? 0 : clamp(1 - Math.abs(step - 1) * 3.2);
  const front = ((time / 2600) % 1) * L.R * 1.25;

  for (let i = 0; i < N; i++) {
    const t = ease(clamp(raw * 1.35 - L.delay[i]));
    let x = A.x[i] + (B.x[i] - A.x[i]) * t, y = A.y[i] + (B.y[i] - A.y[i]) * t;
    let r = A.r[i] + (B.r[i] - A.r[i]) * t; const a = A.a[i] + (B.a[i] - A.a[i]) * t, lit = A.lit[i] + (B.lit[i] - A.lit[i]) * t;
    if (a < 0.02) continue;
    if (loose) { x += Math.sin(time / 2300 + L.phase[i]) * 9 * loose; y += Math.cos(time / 2900 + L.phase[i] * 1.7) * 9 * loose; }
    let hot = 0;
    if (alert) {
      const away = Math.hypot(x - L.cx, y - L.cy);
      hot = away < 7 ? alert : alert * clamp(1 - Math.abs(away - front) / 20);
      r *= 1 + hot * 0.7;
    }
    // Vert d'eau quand le point compte, gris quand il est éteint, orange au passage de l'alerte
    const base = [70 + 59 * lit, 78 + 138 * lit, 84 + 124 * lit];
    ctx.fillStyle = `rgba(${base[0] + (255 - base[0]) * hot | 0},${base[1] + (143 - base[1]) * hot | 0},${base[2] + (90 - base[2]) * hot | 0},${a})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
}

function Dots({ story }) {
  const canvas = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = canvas.current, ctx = el.getContext('2d');
    let layouts, frame = 0, visible = false, shown = 0, last = 0, dirty = true;

    const resize = () => {
      const { width, height } = el.getBoundingClientRect(), ratio = Math.min(2, window.devicePixelRatio || 1);
      if (!width || !height) return;
      el.width = Math.round(width * ratio); el.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0); layouts = buildLayouts(width, height, window.innerWidth >= 1024 ? 0 : 76); dirty = true;
    };
    // Position continue entre les blocs de texte : 0 sur l'accueil, 4 sur le dernier chiffre
    const target = () => {
      const blocks = story.current.querySelectorAll('[data-step]'), wide = window.innerWidth >= 1024;
      const line = wide ? window.innerHeight / 2 : window.innerHeight * 0.66;
      const at = [...blocks].map((b, i) => { const q = b.getBoundingClientRect(); return i === 0 ? q.top + Math.min(q.height / 2, line) : q.top + q.height / 2; });
      if (line <= at[0]) return 0;
      for (let i = 1; i < at.length; i++) if (line < at[i]) return i - 1 + (line - at[i - 1]) / (at[i] - at[i - 1]);
      return at.length - 1;
    };
    const tick = (time) => {
      frame = 0;
      if (!visible || !layouts) return;
      const goal = reduced ? Math.round(target()) : target(), dt = Math.min(50, time - last); last = time;
      const next = reduced ? goal : shown + (goal - shown) * (1 - Math.exp(-dt / 90));
      const moving = Math.abs(next - shown) > 0.0005; shown = next;
      if (moving || dirty || (!reduced && shown < 1.35)) { ctx.clearRect(0, 0, el.width, el.height); draw(ctx, layouts, shown, time, reduced); dirty = false; }
      frame = requestAnimationFrame(tick);
    };
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !frame) { dirty = true; frame = requestAnimationFrame(tick); } });
    const sized = new ResizeObserver(resize);
    resize(); shown = target(); seen.observe(el); sized.observe(el);
    return () => { cancelAnimationFrame(frame); seen.disconnect(); sized.disconnect(); };
  }, [reduced, story]);

  return <canvas ref={canvas} aria-hidden="true" className="block w-full h-full" />;
}

function Count({ step, lang }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, margin: '0px 0px -25% 0px' });
  const show = (v) => `${step.prefix || ''}${v.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', { minimumFractionDigits: step.decimals || 0, maximumFractionDigits: step.decimals || 0 })}${step.suffix || ''}`;

  useEffect(() => {
    if (!ref.current) return undefined;
    if (reduced) { ref.current.textContent = show(step.to); return undefined; }
    if (!inView) { ref.current.textContent = show(step.from); return undefined; }
    const run = animate(step.from, step.to, { duration: 1.3, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => { if (ref.current) ref.current.textContent = show(v); } });
    return () => run.stop();
  }, [inView, reduced, lang]);

  return (
    <>
      <span className="sr-only">{show(step.to)} </span>
      <span ref={ref} aria-hidden="true" className="block whitespace-nowrap tabular-nums text-7xl sm:text-8xl xl:text-9xl font-semibold tracking-tight text-text leading-none">{show(step.to)}</span>
    </>
  );
}

/** `children` est le texte d'accueil : il partage la scène avec les chiffres. */
export default function ImpactStory({ lang, children }) {
  const t = STORY[lang];
  const story = useRef(null);
  return (
    <div ref={story} className="relative mb-20 lg:mb-24 lg:grid lg:grid-cols-2 lg:gap-10">
      <div className="sticky top-0 z-10 h-[36svh] -mx-4 md:-mx-6 bg-gradient-to-b from-ink from-90% to-transparent pointer-events-none lg:order-2 lg:mx-0 lg:h-screen lg:bg-none print:hidden">
        <Dots story={story} />
      </div>
      <div className="lg:order-1">
        <section id="about" data-step="0" className="flex flex-col justify-center pt-6 pb-[18svh] lg:min-h-screen lg:py-24">
          {children}
          <p className="mt-8 text-sm text-muted print:hidden">{t.hint}</p>
        </section>
        <section id="impact" aria-label={t.label}>
          {t.steps.map((step, i) => (
            <div key={i} data-step={i + 1} className="flex flex-col justify-center min-h-[58svh] lg:min-h-[85vh] print:min-h-0 print:py-4">
              <h2>
                <Count step={step} lang={lang} />
                <span className="block mt-3 text-xl md:text-2xl text-text font-medium max-w-md">{step.title}</span>
              </h2>
              <p className="mt-3 text-base md:text-lg text-text/85 leading-relaxed max-w-md">{step.text}</p>
              <p className="mt-3 text-sm text-signal">{step.where}</p>
              <p className="mt-1 text-sm text-muted max-w-md">{step.legend}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
