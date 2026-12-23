import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

/** Vrai si rien ne doit bouger : réglage de l'appareil, ou rendu de la page complète pour les robots. */
export const useStill = () => { const reduced = useReducedMotion(); return import.meta.env.SSR || reduced; };

/** Bande de page pleine largeur. `tinted` : fond gris clair, une section sur deux. */
export const Section = ({ id, tinted, children }) => (
  <section id={id} className={`py-24 md:py-40 ${tinted ? 'bg-panel' : ''}`}><div className="wrap">{children}</div></section>
);

/** Titre de section : il grandit et s'éclaire en entrant dans l'écran. */
export function Heading({ children, center }) {
  const ref = useRef(null);
  const reduced = useStill();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start 1', 'start 0.68'] });
  const opacity = useTransform(p, [0, 1], [0.08, 1]), y = useTransform(p, [0, 1], [56, 0]), scale = useTransform(p, [0, 1], [0.92, 1]);
  return (
    <div ref={ref} className={`mb-12 md:mb-20 ${center ? 'text-center' : ''}`}>
      <motion.h2 style={reduced ? undefined : { opacity, y, scale }} className={`text-[2.75rem] md:text-7xl font-semibold tracking-display leading-[1.05] text-text text-balance ${center ? 'origin-top' : 'origin-top-left'}`}>{children}</motion.h2>
    </div>
  );
}

function Word({ p, from, to, children }) {
  const opacity = useTransform(p, [from, to], [0.16, 1]);
  return <motion.span style={{ opacity }}>{children}</motion.span>;
}

/** Texte qui s'éclaire mot par mot au défilement. */
export function Words({ children, className }) {
  const ref = useRef(null);
  const reduced = useStill();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start 0.82', 'end 0.52'] });
  const words = children.split(' ');
  return (
    <p ref={ref} className={`text-text text-pretty ${className}`}>
      {reduced ? children : words.map((w, i) => <React.Fragment key={i}><Word p={p} from={(i / words.length) * 0.9} to={Math.min(1, (i / words.length) * 0.9 + 0.12)}>{w}</Word>{' '}</React.Fragment>)}
    </p>
  );
}
