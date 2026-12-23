import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { draw, freeze, layOut, loadObjects, recorder, runScene, whenNear } from './dots';
import { currentTheme } from './theme';

/** Teinte associée à chaque objet, pour les grands chiffres. */
export const HUES = { register: 'blue', kiosk: 'orange', truck: 'amber', motor: 'teal', chip: 'pink', search: 'purple', network: 'green', container: 'blue', pallet: 'orange', laptop: 'blue', bottles: 'pink', lock: 'blue', database: 'indigo', scales: 'amber', coins: 'green', gears: 'orange', globe: 'blue' };
export const hue = (name) => ({ color: `rgb(var(--${HUES[name] || 'blue'}))` });

/** Un seul canvas pour plusieurs objets : les points passent de l'un à l'autre quand `active` change. */
export function Stage({ names, active, className }) {
  const canvas = useRef(null), wanted = useRef(active);
  const reduced = useReducedMotion();
  wanted.current = active;
  useEffect(() => {
    let stop, alive = true, layouts, from, to, now = -1, t = 1;
    const cancel = whenNear(canvas.current, () => loadObjects(names).then((data) => {
      if (!alive) return;
      stop = runScene(canvas.current, (w, h) => { layouts = layOut(data, names, w, h, 0, 0.8); now = -1; }, (ctx, w, h, time, dt) => {
        if (now !== wanted.current) {
          // On repart de la position exacte des points, même au milieu d'un changement
          const next = layouts[wanted.current], jump = now < 0 || reduced, whole = !jump && t >= 1 ? to.name : '';
          from = jump ? next : freeze(from); from = { ...from, name: jump ? next.name : whole, live: recorder() }; to = next; t = jump ? 1 : 0; now = wanted.current;
        }
        t = Math.min(1, t + dt / 1050);
        draw(ctx, w, h, from, to, t, time, { still: reduced, snap: from.live });
      });
    }).catch(() => {}));
    return () => { alive = false; cancel(); stop?.(); };
  }, [reduced, names.join()]);
  return <canvas ref={canvas} aria-hidden="true" className={`block w-full ${className}`} />;
}

/** L'objet se monte au fil du défilement, puis reste plein. Une fois en place, on ne redessine plus. */
export function Reveal({ name, className, fill = 0.82, start = 0.98, length = 0.42 }) {
  const canvas = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    let stop, alive = true, pair, drawn = '', busy = true;
    const cancel = whenNear(canvas.current, () => loadObjects([name]).then((data) => {
      if (!alive) return;
      stop = runScene(canvas.current, (w, h) => { pair = layOut(data, ['cloud', name], w, h, 0, fill); drawn = ''; }, (ctx, w, h, time) => {
        const top = canvas.current.getBoundingClientRect().top, vh = window.innerHeight, t = reduced ? 1 : Math.max(0, Math.min(1, (vh * start - top) / (vh * length))), key = `${t.toFixed(3)}${currentTheme()}`;
        if (!busy && key === drawn && t >= 1) return;
        busy = draw(ctx, w, h, pair[0], pair[1], t, time, { still: reduced, quiet: true }); drawn = key;
      });
    }).catch(() => {}));
    return () => { alive = false; cancel(); stop?.(); };
  }, [reduced, name, fill, start, length]);
  return <canvas ref={canvas} aria-hidden="true" className={`block w-full print:hidden [mask-image:linear-gradient(#000_91%,transparent)] ${className}`} />;
}
