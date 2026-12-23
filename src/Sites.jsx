import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Heading, Section, Words, useStill } from './ui';

export const SITES = [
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
      className="focus-ring shrink-0 w-[212px] sm:w-[236px] rounded-[38px] bg-[#1d1d1f] p-[7px] shadow-phone transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-2 motion-reduce:transition-none">
      <span ref={view} className="no-scrollbar block h-[430px] sm:h-[478px] overflow-hidden rounded-[31px]" style={reduced ? { overflowY: 'auto' } : undefined}>
        <img src={file(site.id, i)} alt={`${site.name}, ${site.city} : ${label}`} width="390" height={site.heights[i]} loading="lazy" decoding="async" className="block w-full h-auto" />
      </span>
    </button>
  );
}

/** Les trois téléphones partent empilés et s'écartent au défilement. */
function Fan({ children }) {
  const ref = useRef(null);
  const still = useStill();
  const [wide, setWide] = useState(() => !import.meta.env.SSR && window.matchMedia('(min-width: 1024px)').matches);
  useEffect(() => { const m = window.matchMedia('(min-width: 1024px)'), on = () => setWide(m.matches); m.addEventListener('change', on); return () => m.removeEventListener('change', on); }, []);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start 1', 'start 0.32'] });
  const left = { x: useTransform(p, [0, 1], [190, 0]), rotate: useTransform(p, [0, 1], [-11, 0]), scale: useTransform(p, [0, 1], [0.86, 1]) };
  const right = { x: useTransform(p, [0, 1], [-190, 0]), rotate: useTransform(p, [0, 1], [11, 0]), scale: useTransform(p, [0, 1], [0.86, 1]) };
  const styles = wide && !still ? [left, { zIndex: 1 }, right] : [];
  return (
    <div ref={ref} className="no-scrollbar -mx-5 px-5 py-6 md:-mx-10 md:px-10 lg:m-0 lg:p-0 flex gap-5 lg:gap-6 overflow-x-auto snap-x snap-mandatory lg:overflow-visible">
      {React.Children.map(children, (child, i) => <motion.div style={styles[i]} className="relative shrink-0 snap-center">{child}</motion.div>)}
    </div>
  );
}

export default function Sites({ lang }) {
  const t = TEXT[lang];
  const [big, setBig] = useState(null);
  const dialog = useRef(null);
  useEffect(() => { if (big) dialog.current?.showModal(); }, [big]);
  return (
    <Section id="sites">
      <Heading>{t.title}</Heading>
      <Words className="max-w-4xl text-[1.75rem] md:text-5xl font-semibold leading-[1.2] md:leading-[1.15] tracking-[-0.022em]">{t.intro}</Words>
      {SITES.map((site) => {
        const [text, ...labels] = site[lang];
        return (
          <article key={site.id} className="pt-24 md:pt-40 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16 items-center">
            <div className="mb-6 lg:mb-0">
              <h3 className="text-4xl md:text-5xl font-semibold tracking-display text-text">{site.name}</h3>
              <p className="mt-1 text-lg font-medium text-text">{site.city}</p>
              <p className="mt-4 text-[1.0625rem] md:text-xl leading-relaxed text-muted max-w-sm">{text}</p>
              <a href={site.url} target="_blank" rel="noopener noreferrer" className="link focus-ring mt-5 inline-flex items-center gap-1 text-lg">{t.visit}<span className="sr-only"> {site.name}</span><ArrowUpRight size={18} aria-hidden="true" /></a>
            </div>
            <Fan>{labels.map((label, i) => <Phone key={i} site={site} i={i} label={label} lang={lang} onOpen={() => setBig({ site, i, label })} />)}</Fan>
          </article>
        );
      })}
      <dialog ref={dialog} onClose={() => setBig(null)} onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }} aria-label={big ? `${big.site.name} : ${big.label}` : t.open} className="m-auto w-[min(94vw,430px)] h-[min(92dvh,900px)] overflow-hidden rounded-[32px] bg-card p-0 text-text shadow-phone backdrop:bg-black/50 backdrop:backdrop-blur-md">
        {big && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 pl-5 pr-3 py-2"><p className="text-base font-medium">{big.site.name}, {big.label}</p>
              <button type="button" onClick={() => dialog.current.close()} aria-label={t.close} className="focus-ring grid h-11 w-11 place-items-center rounded-full hover:bg-text/10"><X size={20} /></button></div>
            <div tabIndex={0} className="flex-1 overflow-y-auto overscroll-contain focus:outline-none"><img src={file(big.site.id, big.i)} alt={`${big.site.name}, ${big.label}`} width="390" height={big.site.heights[big.i]} className="block w-full h-auto" /></div>
          </div>
        )}
      </dialog>
    </Section>
  );
}
