import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { RotateCw } from 'lucide-react';
import { createLanyard, strapPath } from './lanyard';

/*
  Un badge suspendu à son cordon. Il tombe, se balance, se laisse tirer à la souris ou au doigt, et se retourne quand on le touche.
  La carte est dessinée en 300 × 430, puis agrandie ou réduite selon la place.
*/
const W = 300, H = 430, HOOK = 21, CLIP = 40;
const TEXT = { fr: 'Retourner le badge', en: 'Turn the badge over' };

export const Turn = ({ lang, onTurn, className = '' }) => (
  // Au clavier seulement : à la souris et au doigt, c'est la carte entière qui répond
  <button type="button" aria-label={TEXT[lang]} onClick={(e) => { if (e.detail === 0) onTurn(); }} className={`focus-ring grid h-9 w-9 place-items-center rounded-full ${className}`}><RotateCw size={17} aria-hidden="true" /></button>
);

/** `half` : nombre de demi-tours demandés. Pair : recto. Impair : verso. `size` et `gap` : hauteur de la carte et vide sous elle, de 0 à 1. */
export default function Badge({ front, back, half, onTurn, drop, id, size = 0.62, gap = 0.09, className = '' }) {
  const box = useRef(null), card = useRef(null), shade = useRef(null), clip = useRef(null), straps = useRef([]), engine = useRef(null), goal = useRef(half), ready = useRef(drop), turn = useRef(onTurn);
  const reduced = useReducedMotion();
  goal.current = half; ready.current = drop; turn.current = onTurn;

  useEffect(() => {
    const el = box.current, body = card.current, rope = createLanyard();
    let frame = 0, last = 0, visible = false, scale = 1, w = 0, spin = goal.current * 180, speed = 0, down = null, fallen = false, late = 0, tx = 0, ty = 0, gx = 0, gy = 0, scroll = window.scrollY;
    const paint = () => {
      const s = rope.state(), deg = (s.angle * 180) / Math.PI;
      body.style.transform = `translate3d(${s.x.toFixed(2)}px,${s.y.toFixed(2)}px,0) rotateZ(${deg.toFixed(2)}deg) rotateX(${ty.toFixed(2)}deg) rotateY(${(spin + tx).toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      body.style.setProperty('--glare', `${(50 + deg * 1.6 + tx * 3).toFixed(1)}%`);
      shade.current.style.transform = `translate(${(s.x + 16 * scale).toFixed(1)}px,${(s.y + 30 * scale).toFixed(1)}px) rotate(${deg.toFixed(2)}deg) scale(${(scale * Math.max(0.12, Math.abs(Math.cos((spin * Math.PI) / 180)))).toFixed(3)},${scale.toFixed(3)})`;
      clip.current.setAttribute('transform', `translate(${s.jx.toFixed(1)} ${s.jy.toFixed(1)}) rotate(${((s.clip * 180) / Math.PI).toFixed(2)}) scale(${scale.toFixed(3)})`);
      const paths = [strapPath(s.left), strapPath(s.right)]; straps.current.forEach((p, i) => p?.setAttribute('d', paths[i % 2]));
    };
    const build = () => {
      w = el.clientWidth; const h = el.clientHeight; if (!w || !h) return;
      scale = Math.min((h * size * (w < 600 ? 1.2 : 1)) / H, (w * 0.86) / W, 1.12); const hook = h - (H - HOOK) * scale - Math.max(16, h * gap);
      rope.build({ cx: w / 2, spread: Math.min(w * 0.26, 150), top: -40, hook, clip: CLIP * scale, w: W * scale, h: (H - HOOK) * scale });
      straps.current.forEach((p) => p?.setAttribute('stroke-width', p.dataset.w * scale));
      if (!fallen && !reduced) rope.lift(hook + H * scale + 60);
      paint(); wake();
    };
    const tick = (time) => {
      frame = 0; const gap = time - last, dt = Math.min(0.1, gap / 1000 || 0.016); last = time;
      if (!visible || !w) return;
      if (reduced) { spin = goal.current * 180; paint(); return; }
      if (!ready.current && !fallen) return;
      // Fenêtre en arrière-plan ou appareil à la peine : on pose la carte au lieu de la faire tomber image par image
      late = gap > 350 ? late + 1 : 0; if (late > 1 && !down) { fallen = true; rope.settle(); spin = goal.current * 180; speed = 0; paint(); frame = requestAnimationFrame(tick); return; }
      fallen = true;
      const alive = rope.advance(dt), to = goal.current * 180;
      speed += ((to - spin) * 120 - speed * 13) * dt; spin += speed * dt;
      const vx = rope.state().vx; tx += (gx + Math.max(-26, Math.min(26, vx * 3.2)) - tx) * Math.min(1, dt * 9); ty += (gy - ty) * Math.min(1, dt * 9);
      paint();
      if (alive || Math.abs(to - spin) + Math.abs(speed) > 0.2 || Math.abs(gx - tx) + Math.abs(gy - ty) > 0.05) frame = requestAnimationFrame(tick); else { spin = to; paint(); }
    };
    const wake = () => { if (!frame && visible) { last = performance.now(); frame = requestAnimationFrame(tick); } };
    engine.current = wake;

    const at = (e) => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const start = (e) => { if (e.button || e.target.closest('a')) return; down = { x: e.clientX, y: e.clientY, far: 0 }; body.setPointerCapture(e.pointerId); if (!reduced) { rope.grab(...at(e)); body.dataset.held = ''; wake(); } };
    const slide = (e) => {
      if (reduced) return;
      if (down) { down.far = Math.max(down.far, Math.hypot(e.clientX - down.x, e.clientY - down.y)); rope.move(...at(e)); wake(); return; }
      if (e.pointerType !== 'mouse') return;
      // Au survol, la carte s'incline vers la souris et se laisse un peu pousser
      const s = rope.state(), [x, y] = at(e); gx = Math.max(-1, Math.min(1, (x - s.x) / (W * scale * 0.5))) * 9; gy = -Math.max(-1, Math.min(1, (y - s.y) / (H * scale * 0.5) - 1)) * 7;
      if (Math.abs(e.movementX) > 2) rope.push(x, y, Math.max(-14, Math.min(14, e.movementX)) * 0.035, 0); wake();
    };
    const end = (e) => { if (!down) return; const tap = e.type === 'pointerup' && down.far < 7; down = null; delete body.dataset.held; rope.drop(); if (tap) turn.current(); wake(); };
    const leave = () => { gx = 0; gy = 0; wake(); };
    // La page défile : la carte a de l'inertie
    const scrolled = () => { const d = window.scrollY - scroll; scroll = window.scrollY; if (!visible || reduced || down || !fallen) return; const s = rope.state(), k = Math.max(-1, Math.min(1, d / 90)); rope.push(s.x, s.y + H * scale * 0.8, k * 0.5, k * 0.7); wake(); };

    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; scroll = window.scrollY; wake(); }), sized = new ResizeObserver(build);
    build(); seen.observe(el); sized.observe(el); window.addEventListener('scroll', scrolled, { passive: true });
    body.addEventListener('pointerdown', start); body.addEventListener('pointermove', slide); body.addEventListener('pointerup', end); body.addEventListener('pointercancel', end); body.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(frame); visible = false; seen.disconnect(); sized.disconnect(); window.removeEventListener('scroll', scrolled); body.removeEventListener('pointerdown', start); body.removeEventListener('pointermove', slide); body.removeEventListener('pointerup', end); body.removeEventListener('pointercancel', end); body.removeEventListener('pointerleave', leave); };
  }, [reduced, size, gap]);
  useEffect(() => { engine.current?.(); }, [half, drop]);

  const odd = Math.abs(half) % 2 === 1, face = 'absolute inset-0 overflow-hidden rounded-[30px] bg-card shadow-phone [backface-visibility:hidden] [-webkit-backface-visibility:hidden]';
  const strap = (i, color, width, extra) => <path key={`${i}${color}`} ref={(p) => { straps.current[extra + i] = p; }} data-w={width} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" />;
  return (
    <div ref={box} className={`pointer-events-none select-none [perspective:1300px] print:hidden ${className}`}>
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
        <defs><linearGradient id={`${id}-strap`} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#0a5fd6" /><stop offset="1" stopColor="#5b4be0" /></linearGradient></defs>
        {[1, 0].map((i) => <g key={i}>{strap(i, 'rgb(0 0 0 / .16)', 21, 0)}{strap(i, i ? '#0a4fb4' : '#1668e3', 19, 2)}{strap(i, 'rgb(255 255 255 / .28)', 1.4, 4)}</g>)}
      </svg>
      <div ref={shade} aria-hidden="true" style={{ width: W, height: H, marginLeft: -W / 2, marginTop: -HOOK, transformOrigin: `50% ${HOOK}px` }} className="absolute left-0 top-0 rounded-[34px] bg-[#101a3a]/20 blur-2xl dark:bg-black/70" />
      <div ref={card} style={{ width: W, height: H, marginLeft: -W / 2, marginTop: -HOOK, transformOrigin: `50% ${HOOK}px`, ...(import.meta.env.SSR ? { left: '50%', top: 60 } : null) }} className="pointer-events-auto absolute left-0 top-0 cursor-grab touch-pan-y [transform-style:preserve-3d] data-[held]:cursor-grabbing">
        {[front, back].map((content, i) => (
          <div key={i} inert={(i === 1) === odd ? undefined : ''} className={`${face} ${i ? '[transform:rotateY(180deg)]' : ''}`}>
            {content}
            <span aria-hidden="true" className="absolute left-1/2 top-[13px] h-4 w-[62px] -translate-x-1/2 rounded-full bg-black/35 shadow-[inset_0_2px_3px_rgb(0_0_0/.45),0_1px_0_rgb(255_255_255/.35)]" />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[30px] ring-1 ring-inset ring-white/25 [background:linear-gradient(112deg,transparent_calc(var(--glare,50%)-22%),rgb(255_255_255/.22)_var(--glare,50%),transparent_calc(var(--glare,50%)+9%))]" />
          </div>
        ))}
      </div>
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
        <defs><linearGradient id={`${id}-metal`} x1="0" x2="1"><stop offset="0" stopColor="#8d9199" /><stop offset=".35" stopColor="#f4f5f7" /><stop offset=".7" stopColor="#a9adb5" /><stop offset="1" stopColor="#6d7179" /></linearGradient></defs>
        <g ref={clip}>
          <rect x="-13" y="-9" width="26" height="17" rx="4" fill="#0b3f94" /><rect x="-9" y="6" width="18" height="6" rx="2" fill={`url(#${id}-metal)`} />
          <path d="M0 12v5M0 17c-8 0-9 8-9 13 0 8 4 13 9 13s8-4 8-9" fill="none" stroke={`url(#${id}-metal)`} strokeWidth="4.6" strokeLinecap="round" /><path d="M0 17c5 1 8 6 8 13" fill="none" stroke="#c9ccd2" strokeWidth="3" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
