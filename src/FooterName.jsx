import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

/*
  Fin de page : le nuage de points de l'accueil revient et forme le nom.
  Les points s'écartent au passage du pointeur.
*/

const TAU = Math.PI * 2;
const seeded = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

/** Place un point par case de trame couverte par le texte. */
function sampleName(w, h, lines) {
  const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h);
  const g = c.getContext('2d', { willReadFrequently: true });
  const font = (s) => `800 ${s}px "Bricolage Grotesque Variable", sans-serif`;
  let size = h / lines.length / 0.95;
  g.font = font(size);
  size *= Math.min(1, (w * 0.98) / Math.max(...lines.map((l) => g.measureText(l).width)));
  g.font = font(size); g.textBaseline = 'middle'; g.fillStyle = '#fff';
  lines.forEach((l, i) => g.fillText(l, 0, h / 2 + (i - (lines.length - 1) / 2) * size * 0.95));
  const data = g.getImageData(0, 0, c.width, c.height).data, step = Math.max(4, size / 25), dots = [];
  for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) {
    const px = data[((y | 0) * c.width + (x | 0)) * 4 + 3];
    if (px > 100) dots.push({ x, y, r: step * 0.36 });
  }
  return dots.map((d, i) => ({ ...d, sx: w * (seeded(i) * 1.1 - 0.05), sy: h * (seeded(i + 5000) * 2.2 - 1.1), wait: seeded(i + 9000) * 0.35, px: 0, py: 0 }));
}

export default function FooterName({ name }) {
  const canvas = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = canvas.current, ctx = el.getContext('2d');
    let dots = [], w = 0, h = 0, frame = 0, visible = false, shown = -1, pointer = null, alive = true;
    const build = () => {
      const box = el.getBoundingClientRect(), ratio = Math.min(2, window.devicePixelRatio || 1);
      if (!box.width) return;
      w = box.width; h = box.height; el.width = Math.round(w * ratio); el.height = Math.round(h * ratio); ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      dots = sampleName(w, h, w < 700 ? name.split(' ') : [name]); shown = -1;
    };
    const tick = () => {
      frame = 0; if (!visible) return;
      const box = el.getBoundingClientRect();
      const goal = reduced ? 1 : Math.max(0, Math.min(1, (window.innerHeight - box.top - h * 0.15) / (h * 0.85)));
      const next = shown < 0 ? goal : shown + (goal - shown) * 0.14;
      let busy = Math.abs(next - shown) > 0.0004 || pointer; shown = next;
      for (const d of dots) {
        let tx = 0, ty = 0;
        if (pointer && !reduced) { const dx = d.x - pointer.x, dy = d.y - pointer.y, dist = Math.hypot(dx, dy) || 1, push = Math.max(0, 1 - dist / 90) * 26; tx = (dx / dist) * push; ty = (dy / dist) * push; }
        d.px += (tx - d.px) * 0.16; d.py += (ty - d.py) * 0.16;
        if (Math.abs(d.px) + Math.abs(d.py) > 0.05) busy = true;
      }
      if (busy) {
        ctx.clearRect(0, 0, w, h);
        for (const d of dots) {
          const k = Math.max(0, Math.min(1, shown * 1.35 - d.wait)), t = 1 - (1 - k) ** 3, near = Math.min(1, Math.hypot(d.px, d.py) / 14);
          ctx.fillStyle = `rgba(${129 + 126 * near | 0},${216 - 73 * near | 0},${208 - 118 * near | 0},${0.25 + 0.75 * t})`;
          ctx.beginPath(); ctx.arc(d.sx + (d.x - d.sx) * t + d.px, d.sy + (d.y - d.sy) * t + d.py, d.r, 0, TAU); ctx.fill();
        }
      }
      frame = requestAnimationFrame(tick);
    };
    const move = (e) => { const b = el.getBoundingClientRect(); pointer = { x: e.clientX - b.left, y: e.clientY - b.top }; };
    const leave = () => { pointer = null; };
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !frame) { shown = -1; frame = requestAnimationFrame(tick); } });
    const sized = new ResizeObserver(build);
    // La police doit être prête avant de tracer le nom
    document.fonts.load('800 100px "Bricolage Grotesque Variable"', name).finally(() => { if (alive) { build(); sized.observe(el); seen.observe(el); } });
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave);
    return () => { alive = false; cancelAnimationFrame(frame); seen.disconnect(); sized.disconnect(); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, [name, reduced]);

  return <canvas ref={canvas} role="img" aria-label={name} className="block w-full h-[240px] sm:h-[300px] md:h-[clamp(140px,17vw,220px)] touch-pan-y print:hidden" />;
}
