import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';

const TEXT = { fr: { open: 'Agrandir', close: 'Fermer' }, en: { open: 'Enlarge', close: 'Close' } };
const FRAMES = {
  phone: { box: 'w-[212px] sm:w-[236px] rounded-[38px] bg-[#1d1d1f] p-[7px]', view: 'h-[430px] sm:h-[478px] rounded-[31px]' },
  window: { box: 'w-full rounded-[14px] bg-[#e9e9ec] dark:bg-[#3a3a3d]', view: 'aspect-[16/10] rounded-b-[14px]', dots: true },
};

/**
  Une longue capture dans un téléphone ou une fenêtre. Elle suit le défilement de la page, une fois centrée :
  on voit donc d'abord l'en-tête du site. Quand la souris bouge dessus, la molette la fait défiler. Un clic l'agrandit.
*/
export function Shot({ src, width, height, title, alt, lang, frame = 'phone', reverse, onOpen, className = '' }) {
  const view = useRef(null), mine = useRef(false), f = FRAMES[frame];
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return undefined;
    const el = view.current; let loop = 0, visible = false;
    const follow = () => {
      loop = 0; if (!visible) return;
      if (!mine.current) { const b = el.getBoundingClientRect(), line = window.innerHeight * 0.62, p = Math.max(0, Math.min(1, (line - b.top - b.height / 2) / (line + b.height / 2))), run = Math.min(el.scrollHeight - el.clientHeight, 1500); el.scrollTop = (reverse ? 1 - p : p) * run; }
      loop = requestAnimationFrame(follow);
    };
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !loop) loop = requestAnimationFrame(follow); });
    seen.observe(el);
    return () => { cancelAnimationFrame(loop); seen.disconnect(); };
  }, [reduced, reverse]);
  const take = (e) => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) { mine.current = true; view.current.style.overflowY = 'auto'; } };
  const release = () => { view.current.style.overflowY = reduced ? 'auto' : 'hidden'; };
  return (
    <button type="button" onClick={() => onOpen({ src, width, height, title, alt })} onPointerMove={take} onPointerLeave={release} aria-label={`${TEXT[lang].open}, ${title}`}
      className={`focus-ring block shrink-0 ${f.box} shadow-phone transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-2 motion-reduce:transition-none ${className}`}>
      {f.dots && <span aria-hidden="true" className="flex gap-1.5 px-3.5 py-2.5">{['#ff5f57', '#febc2e', '#28c840'].map((c) => <span key={c} style={{ background: c }} className="h-2.5 w-2.5 rounded-full" />)}</span>}
      <span ref={view} className={`no-scrollbar block overflow-hidden ${f.view}`} style={reduced ? { overflowY: 'auto' } : undefined}>
        <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" className="block w-full h-auto" />
      </span>
    </button>
  );
}

/** Fenêtre d'agrandissement. Retourne [ouvrir, élément à placer dans la page]. */
export function useViewer(lang) {
  const [big, setBig] = useState(null);
  const dialog = useRef(null), t = TEXT[lang];
  useEffect(() => { if (big) dialog.current?.showModal(); }, [big]);
  return [setBig, (
    <dialog ref={dialog} onClose={() => setBig(null)} onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }} aria-label={big?.title || t.open} className={`m-auto ${big?.width > 600 ? 'w-[min(94vw,1000px)] h-[min(92dvh,860px)]' : 'w-[min(94vw,430px)] h-[min(92dvh,900px)]'} overflow-hidden rounded-[32px] bg-card p-0 text-text shadow-phone backdrop:bg-black/50 backdrop:backdrop-blur-md`}>
      {big && (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 pl-5 pr-3 py-2"><p className="text-base font-medium">{big.title}</p>
            <button type="button" onClick={() => dialog.current.close()} aria-label={t.close} className="focus-ring grid h-11 w-11 place-items-center rounded-full hover:bg-text/10"><X size={20} /></button></div>
          <div tabIndex={0} className="flex-1 overflow-y-auto overscroll-contain focus:outline-none"><img src={big.src} alt={big.alt} width={big.width} height={big.height} className="block w-full h-auto" /></div>
        </div>
      )}
    </dialog>
  )];
}
