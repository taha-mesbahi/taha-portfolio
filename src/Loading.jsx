import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { isChristmas } from './festive';
import { SCENE } from './robot/scene';

/*
  Écran de chargement, 5 secondes : le robot en 3D (Spline) tourne la tête vers le curseur.
  Pendant les fêtes, notre page robot.html affiche le même robot avec un bonnet qui suit sa tête et des confettis.
*/
const FESTIVE = !import.meta.env.SSR && isChristmas();

/** `onDressed` : appelé quand le robot et son bonnet sont prêts. */
export default function LoadingScreen({ onDressed }) {
  const frame = useRef(null), alive = useRef(false), [dressed, setDressed] = useState(FESTIVE);
  useEffect(() => {
    if (!dressed) return undefined;
    const hear = (e) => { if (e.source !== frame.current?.contentWindow) return; if (e.data === 'robot:la') alive.current = true; if (e.data === 'robot:panne') setDressed(false); if (e.data === 'robot:pret') onDressed?.(); };
    window.addEventListener('message', hear); return () => window.removeEventListener('message', hear);
  }, [dressed]);
  return (
    <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.8 } }} className="fixed inset-0 z-[9999] bg-black flex items-center justify-center overflow-hidden">
      {dressed
        ? <iframe key="fetes" ref={frame} src={`${import.meta.env.BASE_URL}robot.html`} title="Loading Robot" sandbox="allow-scripts"
            // Page chargée mais muette : retour au robot d'origine
            onLoad={() => setTimeout(() => { if (!alive.current) setDressed(false); }, 1500)}
            className="absolute inset-0 h-full w-full border-0" />
        : <iframe key="robot" src={SCENE} title="Loading Robot"
            // Capteurs nécessaires au rendu 3D sur mobile
            allow="fullscreen; accelerometer; gyroscope; magnetometer; execution-while-out-of-viewport; execution-while-not-rendered"
            className="absolute inset-0 h-full w-full border-0" />}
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
