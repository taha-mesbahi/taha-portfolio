import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';

const SITES = [
  { id: 'planet', name: 'Planet Food', city: 'Elbeuf', url: 'https://planetfood-elbeuf.fr/', heights: [5908, 3132, 1560],
    fr: ['Accueil animé au défilement, carte illustrée et commande personnalisée.', 'accueil et carte', 'burgers', 'personnalisation'], en: ['Scroll-animated home page, illustrated menu and custom orders.', 'home and menu', 'burgers', 'customization'] },
  { id: 'chb', name: 'CHB', city: 'Elbeuf', url: 'https://chb-elbeuf.com/', heights: [5908, 4220, 1165],
    fr: ['Carte par catégories, avec un filtre pour masquer les produits selon 12 allergènes.', 'carte', 'burgers', 'filtre d’allergènes'], en: ['Menu by category, with a filter that hides products by 12 allergens.', 'menu', 'burgers', 'allergen filter'] },
  { id: 'best', name: 'Le Best', city: 'Caudebec-lès-Elbeuf', url: 'https://lebest-caudebec.fr/', heights: [5064, 2898, 1688],
    fr: ['Vitrine plein écran, puis commande composée étape par étape.', 'accueil et carte', 'burgers', 'personnalisation'], en: ['Full-screen storefront, then orders built step by step.', 'home and menu', 'burgers', 'customization'] },
];
const TEXT = {
  fr: { title: 'Sites de restaurants', intro: 'Trois exemples parmi plus de 40 fast-foods équipés en France. J’ai tout fait de A à Z, de la caisse au site de commande.', visit: 'Ouvrir le site', open: 'Agrandir', close: 'Fermer' },
  en: { title: 'Restaurant websites', intro: 'Three examples among more than 40 fast-food restaurants equipped in France. I built everything end to end, from the till to the ordering website.', visit: 'Open the website', open: 'Enlarge', close: 'Close' },
};
const file = (id, i) => `${import.meta.env.BASE_URL}sites/${id}-${i + 1}.webp`;

/*
  Une capture longue dans un téléphone. Elle suit le défilement de la page, une fois le téléphone centré :
  on voit donc d'abord l'en-tête du site.
  Quand la souris bouge dessus, la molette la fait défiler. Un clic l'agrandit.
*/
function Phone({ site, i, label, lang, onOpen }) {
  const view = useRef(null), mine = useRef(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return undefined;
    const el = view.current; let frame = 0, visible = false;
    const follow = () => {
      frame = 0; if (!visible) return;
      if (!mine.current) { const b = el.getBoundingClientRect(), line = window.innerHeight * 0.62, p = Math.max(0, Math.min(1, (line - b.top - b.height / 2) / (line + b.height / 2))), run = Math.min(el.scrollHeight - el.clientHeight, 1500); el.scrollTop = (i === 1 ? 1 - p : p) * run; }
      frame = requestAnimationFrame(follow);
    };
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !frame) frame = requestAnimationFrame(follow); });
    seen.observe(el);
    return () => { cancelAnimationFrame(frame); seen.disconnect(); };
  }, [reduced, i]);
  const take = (e) => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) { mine.current = true; view.current.style.overflowY = 'auto'; } };
  const release = () => { view.current.style.overflowY = reduced ? 'auto' : 'hidden'; };
  return (
    <button type="button" onClick={onOpen} onPointerMove={take} onPointerLeave={release} aria-label={`${TEXT[lang].open}, ${site.name} : ${label}`}
      className="group shrink-0 snap-center w-[212px] sm:w-[236px] rounded-[30px] border border-line bg-panel p-2 hover:border-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal">
      <span ref={view} className="no-scrollbar block h-[430px] sm:h-[478px] overflow-hidden rounded-[22px]" style={reduced ? { overflowY: 'auto' } : undefined}>
        <img src={file(site.id, i)} alt="" width="390" height={site.heights[i]} loading="lazy" decoding="async" className="block w-full h-auto" />
      </span>
    </button>
  );
}

export default function Sites({ lang }) {
  const t = TEXT[lang];
  const [big, setBig] = useState(null);
  const dialog = useRef(null);
  useEffect(() => { if (big) dialog.current?.showModal(); }, [big]);
  return (
    <section id="sites" className="py-20 md:py-28 scroll-mt-4">
      <h2 className="text-4xl md:text-6xl font-semibold tracking-tight text-text">{t.title}</h2>
      <p className="mt-6 mb-12 md:mb-20 text-lg md:text-xl leading-relaxed text-text/85 max-w-prose">{t.intro}</p>
      {SITES.map((site) => {
        const [text, ...labels] = site[lang];
        return (
          <article key={site.id} className="border-t border-line py-10 md:py-14 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-14 items-center">
            <div className="mb-8 lg:mb-0">
              <h3 className="text-3xl md:text-4xl font-semibold tracking-tight text-text">{site.name}</h3>
              <p className="mt-1 text-base text-signal">{site.city}</p>
              <p className="mt-4 text-base md:text-lg leading-relaxed text-text/85 max-w-sm">{text}</p>
              <a href={site.url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-1.5 text-base text-text underline decoration-1 underline-offset-4 decoration-signal/50 hover:decoration-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal">{t.visit}<span className="sr-only"> {site.name}</span><ArrowUpRight size={16} aria-hidden="true" /></a>
            </div>
            <div className="no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 flex gap-4 lg:gap-5 overflow-x-auto snap-x snap-mandatory lg:overflow-visible">
              {labels.map((label, i) => <Phone key={i} site={site} i={i} label={label} lang={lang} onOpen={() => setBig({ site, i, label })} />)}
            </div>
          </article>
        );
      })}
      <dialog ref={dialog} onClose={() => setBig(null)} onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }} aria-label={big ? `${big.site.name} : ${big.label}` : t.open} className="m-auto w-[min(94vw,430px)] h-[min(92dvh,900px)] overflow-hidden rounded-3xl border border-line bg-panel p-0 text-text backdrop:bg-black/80">
        {big && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 px-4 py-2"><p className="text-base">{big.site.name}, {big.label}</p>
              <button type="button" onClick={() => dialog.current.close()} aria-label={t.close} className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal"><X size={20} /></button></div>
            <div tabIndex={0} className="flex-1 overflow-y-auto overscroll-contain focus:outline-none"><img src={file(big.site.id, big.i)} alt={`${big.site.name}, ${big.label}`} width="390" height={big.site.heights[big.i]} className="block w-full h-auto" /></div>
          </div>
        )}
      </dialog>
    </section>
  );
}
