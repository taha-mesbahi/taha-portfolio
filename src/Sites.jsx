import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Shot, useViewer } from './Shots';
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
  fr: { title: 'Sites de restaurants', intro: 'Trois exemples parmi plus de 40 fast-foods équipés en France. J’ai tout fait de A à Z, de la caisse au site de commande.', visit: 'Ouvrir le site' },
  en: { title: 'Restaurant websites', intro: 'Three examples among more than 40 fast-food restaurants equipped in France. I built everything end to end, from the till to the ordering website.', visit: 'Open the website' },
};
const file = (id, i) => `${import.meta.env.BASE_URL}sites/${id}-${i + 1}.webp`;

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
  const [enlarge, viewer] = useViewer(lang);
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
            <Fan>{labels.map((label, i) => <Shot key={i} lang={lang} src={file(site.id, i)} width={390} height={site.heights[i]} title={`${site.name}, ${label}`} alt={`${site.name}, ${site.city} : ${label}`} reverse={i === 1} onOpen={enlarge} />)}</Fan>
          </article>
        );
      })}
      {viewer}
    </Section>
  );
}
