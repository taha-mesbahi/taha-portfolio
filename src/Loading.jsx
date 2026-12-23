import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { createHat, createPaper, fit, isChristmas, preload } from './festive';

/*
  Écran de chargement, 5 secondes : le robot en 3D (Spline). À Noël, il reçoit un bonnet et des confettis.
  La scène vient d'un autre site, on ne peut rien y ajouter. Mais elle démarre toujours avec le chargement de son cadre et sa caméra recule toujours de la même façon :
  on refait donc ici le même mouvement de caméra, et le décor reste collé au robot pendant tout le recul.
*/
const FESTIVE = !import.meta.env.SSR && isChristmas();
if (FESTIVE) preload();

// Relevé image par image : temps après le chargement (ms), puis largeur de la tête, haut de la tête et décalage du centre, en millièmes de la hauteur de l'écran
const CAMERA = [[450, 437.5, 152.5, -20], [646, 436, 152.5, -20], [857, 427.5, 152.5, -19.4], [1096, 412.5, 151.3, -18.1], [1338, 393.8, 151.3, -17.5], [1554, 368.8, 150, -17.5], [1789, 332.5, 148.8, -15.6], [2023, 293.8, 146.3, -13.8], [2240, 247.5, 143.8, -11.9], [2471, 185, 137.5, -8.1], [2634, 166.3, 135, -7.5], [2850, 156.3, 132.5, -7.5], [3050, 155, 132.5, -7]];
function headAt(ms, h) {
  let i = 0; while (i < CAMERA.length - 2 && ms > CAMERA[i + 1][0]) i++;
  const a = CAMERA[i], b = CAMERA[i + 1], k = Math.max(0, Math.min(1, (ms - a[0]) / (b[0] - a[0]))), prev = CAMERA[Math.max(0, i - 1)], next = CAMERA[Math.min(CAMERA.length - 1, i + 2)];
  // Courbe d'Hermite : pas d'à-coup entre deux relevés
  const [wide, top, x] = [1, 2, 3].map((c) => { const m0 = ((b[c] - prev[c]) / (b[0] - prev[0] || 1)) * (b[0] - a[0]), m1 = ((next[c] - a[c]) / (next[0] - a[0] || 1)) * (b[0] - a[0]), k2 = k * k, k3 = k2 * k; return ((2 * k3 - 3 * k2 + 1) * a[c] + (k3 - 2 * k2 + k) * m0 + (-2 * k3 + 3 * k2) * b[c] + (k3 - k2) * m1) * (h / 1000); });
  return { wide, top, x };
}
const FINAL = 0.155, FAR = 10, REST = -0.1;

function Festive({ since }) {
  const canvas = useRef(null);
  useEffect(() => {
    const hat = createHat(), paper = createPaper({ rate: 46 }), still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0, last = performance.now(), y = -3.4, v = 0, landed = false, lean = -0.5, leaning = 0, start = 0, hits = 0;
    const tick = (now) => {
      if (!canvas.current) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now; const { ctx, w, h } = fit(canvas.current), ms = now - since, head = headAt(ms, h);
      const view = { x: w / 2 + head.x, y: head.top + head.wide * 0.2, unit: head.wide, far: (FAR * FINAL * h) / head.wide, last: FINAL * h };
      // Le bonnet tombe dès que le robot est là, rebondit à peine et se tasse
      if (hat.ready() && ms > 380) {
        if (!start) { start = now; if (still) { y = 0; landed = true; lean = REST; } }
if (!landed) {
          v += 11 * dt; y += v * dt;
          if (y >= 0) { y = 0; hat.kick(-3.4, v * 0.42); if (!hits) { paper.burst(0, -0.9, 0.1, 85, 8.5); leaning += 2.2; } hits += 1; v *= -0.16; if (hits > 2) { landed = true; v = 0; } }
        }
        leaning += ((REST - lean) * 90 - leaning * 9) * dt; lean += leaning * dt; hat.step(dt, landed ? 0.1 * Math.sin(ms / 640) : 0.3);
      }
      paper.step(dt, view, w, h); paper.draw(ctx, view, w, h, false);
      if (start) hat.draw(ctx, view.x, view.y + y * head.wide, head.wide * 0.452, lean);
      paper.draw(ctx, view, w, h, true); frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame);
  }, [since]);
  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}

export default function LoadingScreen() {
  const [since, setSince] = useState(0);
  return (
    <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.8 } }} className="fixed inset-0 z-[9999] bg-black flex items-center justify-center overflow-hidden">
      <iframe src="https://my.spline.design/nexbotrobotcharacterconcept-FDt7cww2KDcL0RxmRfz1cZG7/" title="Loading Robot" onLoad={() => setSince(performance.now())}
        // Capteurs nécessaires au rendu 3D sur mobile
        allow="fullscreen; accelerometer; gyroscope; magnetometer; execution-while-out-of-viewport; execution-while-not-rendered"
        // À Noël, le robot ne suit pas la souris : il sortirait de son bonnet
        className={`absolute inset-0 h-full w-full border-0 ${FESTIVE ? 'pointer-events-none' : ''}`} />
      {FESTIVE && since > 0 && <Festive since={since} />}
      <div className="absolute bottom-16 left-0 right-0 text-center pointer-events-none px-4 z-10">
        <div className="inline-flex flex-col items-center gap-3">
          <div className="text-[#81D8D0] font-mono text-xs md:text-sm tracking-[0.2em] animate-pulse">SYSTEM INITIALIZATION...</div>
          <div className="w-48 md:w-64 h-1 bg-white/10 rounded-full overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 5, ease: 'linear' }} className="h-full bg-[#81D8D0]" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
