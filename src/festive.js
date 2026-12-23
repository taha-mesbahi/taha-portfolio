/* Décor de Noël : du 1er décembre au 2 janvier inclus, chaque année, à la date de l'appareil du visiteur. */
export const isChristmas = (now = new Date()) => now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 2);

const seeded = (i) => { const v = Math.sin(i * 91.7 + 4.3) * 43758.5453; return v - Math.floor(v); };

/** Bonnet dessiné en SVG : 400 × 300, la fourrure repose sur la courbe du bas. */
export function hatSvg(id = 'hat') {
  // Fourrure : des boules serrées le long d'une courbe, les plus claires devant
  const fur = (n, at, r, k) => Array.from({ length: n }, (_, i) => { const [x, y] = at(i / (n - 1)), s = r * (0.78 + seeded(i + k) * 0.5); return `<circle cx="${(x + (seeded(i + k + 40) - 0.5) * r * 0.5).toFixed(1)}" cy="${(y + (seeded(i + k + 80) - 0.5) * r * 0.7).toFixed(1)}" r="${s.toFixed(1)}"/>`; }).join('');
  const band = (dy) => (t) => [34 + 316 * t, 236 + dy + Math.sin(t * Math.PI) * 34], ball = (r) => (t) => [Math.cos(t * 6.283) * r, Math.sin(t * 6.283) * r];
  return `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="display:block;width:100%;overflow:visible">
<defs><linearGradient id="${id}-r" x1="0" y1="0" x2="1" y2=".55"><stop offset="0" stop-color="#ff5a52"/><stop offset=".45" stop-color="#dc1f2b"/><stop offset="1" stop-color="#96101c"/></linearGradient>
<linearGradient id="${id}-t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f13a3f"/><stop offset="1" stop-color="#a5131f"/></linearGradient>
<radialGradient id="${id}-b" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#eef2f8"/><stop offset="1" stop-color="#bcc8da"/></radialGradient></defs>
<path d="M52 244C58 150 118 38 214 26c44-5 82 18 98 52 22 48 26 108 24 166-70 42-206 42-284 0Z" fill="url(#${id}-r)"/>
<path d="M120 246c2-70 34-140 92-176M206 262c-4-64 14-120 44-160" fill="none" stroke="#7d0c17" stroke-opacity=".28" stroke-width="7" stroke-linecap="round"/><path d="M84 214c10-66 46-126 96-158" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="9" stroke-linecap="round"/>
<g class="hat-tail" style="transform-origin:262px 52px"><path d="M186 32c66-30 138-6 170 54 13 24 21 46 25 72l-38 10c-12-34-34-60-80-72Z" fill="url(#${id}-t)"/><path d="M262 56c44 16 74 48 92 96" fill="none" stroke="#7d0c17" stroke-opacity=".3" stroke-width="6" stroke-linecap="round"/>
<g transform="translate(372 184)"><circle r="28" fill="url(#${id}-b)"/><g fill="#dde4ef">${fur(15, ball(24), 9, 5)}</g><g fill="#fff">${fur(12, ball(14), 11, 25)}<circle cx="-4" cy="-5" r="15"/></g></g></g>
<g fill="#c9d3e2">${fur(26, band(17), 17, 100)}</g><g fill="#e9eef6">${fur(28, band(6), 19, 200)}</g><g fill="#fff">${fur(26, band(-5), 16, 300)}</g></svg>`;
}

const PAPER = { light: ['#e5383b', '#1f9d57', '#f0a81c', '#d6e6f7', '#c9184a'], dark: ['#ff5a5f', '#38c172', '#ffc94a', '#ffffff', '#ff7aa2'] };

/** Confettis et flocons sur un canvas. Retourne { burst(x, y, nombre), stop() }. */
export function confetti(canvas, { theme = 'light', rate = 26, start = 0 } = {}) {
  const ctx = canvas.getContext('2d'), still = window.matchMedia('(prefers-reduced-motion: reduce)').matches; let bits = [], w = 0, h = 0, frame = 0, last = 0, due = 0;
  if (still) return { burst() {}, stop() {} };
  const colors = PAPER[theme], rnd = (a, b) => a + Math.random() * (b - a);
  const bit = (x, y, vx, vy) => ({ x, y, vx, vy, s: rnd(5, 11), c: colors[(Math.random() * colors.length) | 0], a: rnd(0, 6.3), va: rnd(-4, 4), f: rnd(0, 6.3), vf: rnd(4, 11), sway: rnd(0.6, 1.6), kind: Math.random() < 0.22 ? 'snow' : Math.random() < 0.3 ? 'dot' : 'strip' });
  const size = () => { const k = Math.min(2, window.devicePixelRatio || 1); w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * k; canvas.height = h * k; ctx.setTransform(k, 0, 0, k, 0, 0); };
  const burst = (x, y, n = 90) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(120, 620); bits.push(bit(x, y, Math.cos(a) * v, Math.sin(a) * v - 260)); } };
  const flake = (r) => { ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3; ctx.moveTo(-Math.cos(a) * r, -Math.sin(a) * r); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.stroke(); };
  const tick = (now) => {
    const dt = Math.min(0.04, (now - last) / 1000 || 0.016); last = now; due += rate * (w / 1200 + 0.35) * dt;
    while (due > 1) { due -= 1; bits.push(bit(rnd(-20, w + 20), -20, rnd(-20, 20), rnd(60, 130))); }
    ctx.clearRect(0, 0, w, h);
    for (const b of bits) {
      b.vy += (150 * (b.kind === 'snow' ? 0.35 : 1) - b.vy * 0.95) * dt; b.vx *= 1 - 0.9 * dt; b.a += b.va * dt; b.f += b.vf * dt; b.x += (b.vx + Math.sin(b.f * 0.35) * 26 * b.sway) * dt; b.y += b.vy * dt;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.fillStyle = b.c; ctx.strokeStyle = theme === 'dark' ? '#fff' : '#9cc3ea'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      if (b.kind === 'snow') flake(b.s * 0.75); else if (b.kind === 'dot') { ctx.beginPath(); ctx.arc(0, 0, b.s * 0.42, 0, 6.283); ctx.fill(); } else { ctx.scale(1, Math.cos(b.f)); ctx.fillRect(-b.s / 2, -b.s * 0.32, b.s, b.s * 0.64); }
      ctx.restore();
    }
    bits = bits.filter((b) => b.y < h + 30); if (bits.length > 700) bits.splice(0, bits.length - 700);
    frame = requestAnimationFrame(tick);
  };
  const sized = new ResizeObserver(size); size(); sized.observe(canvas);
  const timer = setTimeout(() => { last = performance.now(); frame = requestAnimationFrame(tick); }, start);
  return { burst, stop() { clearTimeout(timer); cancelAnimationFrame(frame); sized.disconnect(); } };
}
