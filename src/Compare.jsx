import React, { useEffect, useRef } from 'react';
import { useStill } from './ui';

/** Deux captures de la même fenêtre. Au défilement, la version sombre s'ouvre jusqu'au milieu ; ensuite, on déplace la limite soi-même. */
export default function Compare({ light, dark, width, height, alt, label, className = '' }) {
  const box = useRef(null), range = useRef(null), touched = useRef(false);
  const still = useStill();
  const set = (v) => { box.current.style.setProperty('--cut', `${v}%`); range.current.value = v; };
  useEffect(() => {
    if (still) return undefined;
    let loop = 0;
    const update = () => { loop = 0; if (touched.current) return; const b = box.current.getBoundingClientRect(), vh = window.innerHeight, p = Math.max(0, Math.min(1, (vh * 0.86 - b.top) / (vh * 0.6))); set(100 - 50 * p * p * (3 - 2 * p)); };
    const ask = () => { if (!loop) loop = requestAnimationFrame(update); };
    update(); window.addEventListener('scroll', ask, { passive: true }); window.addEventListener('resize', ask);
    return () => { cancelAnimationFrame(loop); window.removeEventListener('scroll', ask); window.removeEventListener('resize', ask); };
  }, [still]);
  const img = 'block w-full h-auto select-none';
  return (
    <div ref={box} style={{ '--cut': '50%' }} className={`group relative [filter:drop-shadow(0_24px_36px_rgb(20_28_60/0.28))] ${className}`}>
      <img src={light} alt={alt} width={width} height={height} loading="lazy" decoding="async" draggable="false" className={img} />
      <img src={dark} alt="" width={width} height={height} loading="lazy" decoding="async" draggable="false" className={`${img} absolute inset-0 [clip-path:inset(0_0_0_var(--cut))]`} />
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-[var(--cut)] w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.12)]">
        <span className="absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#1d1d1f] shadow-float transition-transform duration-300 group-hover:scale-110"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 5 2.5 9 6 13M12 5l3.5 4L12 13" /></svg></span>
      </span>
      <input ref={range} type="range" min="0" max="100" defaultValue="50" aria-label={label} onChange={(e) => { touched.current = true; box.current.style.setProperty('--cut', `${e.target.value}%`); }} className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y appearance-none bg-transparent opacity-0 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal [&::-webkit-slider-thumb]:h-10 [&::-webkit-slider-thumb]:w-10 [&::-webkit-slider-thumb]:appearance-none" />
    </div>
  );
}
