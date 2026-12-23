import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { confetti, hatSvg, isChristmas } from './festive';

/*
  Écran de chargement, 5 secondes : le robot en 3D (Spline). À Noël, il reçoit un bonnet.
  La scène vient d'un autre site, on ne peut rien y ajouter : le bonnet est posé par-dessus.
  La caméra part du visage et recule pendant 3 secondes. Le bonnet tombe à la fin du recul, à la taille de cette pose, qui dépend seulement de la hauteur de l'écran.
  Le robot ne suit pas la souris pendant cette période, sinon il bougerait sans son bonnet.
*/
const LANDING = 2.35;
function Festive({ on }) {
  const paper = useRef(null);
  useEffect(() => { if (!on) return undefined; const c = confetti(paper.current, { theme: 'light', rate: 34 }); const pop = setTimeout(() => c.burst(innerWidth * 0.5 - innerHeight * 0.006, innerHeight * 0.12, 120), (LANDING + 0.42) * 1000); return () => { clearTimeout(pop); c.stop(); }; }, [on]);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {on && (
        <div className="absolute inset-y-0 left-1/2 aspect-square h-full -translate-x-1/2">
          <motion.div initial={{ y: '-190%', rotate: -30 }} animate={{ y: 0, rotate: -7 }} transition={{ type: 'spring', stiffness: 120, damping: 13, delay: LANDING }} className="hat absolute left-[40.4%] top-[5%] w-[19%]" dangerouslySetInnerHTML={{ __html: hatSvg('robot') }} />
        </div>
      )}
      <canvas ref={paper} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

export default function LoadingScreen() {
  const [festive] = useState(() => isChristmas()), [ready, setReady] = useState(false);
  return (
    <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.8 } }} className="fixed inset-0 z-[9999] bg-black flex items-center justify-center overflow-hidden">
      <iframe src="https://my.spline.design/nexbotrobotcharacterconcept-FDt7cww2KDcL0RxmRfz1cZG7/" title="Loading Robot" onLoad={() => setReady(true)}
        // Capteurs nécessaires au rendu 3D sur mobile
        allow="fullscreen; accelerometer; gyroscope; magnetometer; execution-while-out-of-viewport; execution-while-not-rendered"
        className={`absolute inset-0 h-full w-full border-0 ${festive ? 'pointer-events-none' : ''}`} />
      {festive && <Festive on={ready} />}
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
