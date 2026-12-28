import React, { useEffect, useRef, useState } from 'react';
import { Heading, Section, useStill } from './ui';
import { citiesText } from './cities/text';
import { LOOK, useLayout } from './cities/layout';
import { currentTheme, useTheme } from './theme';

const BASE = `${import.meta.env.BASE_URL}villes/`;

/** Emblème gravé, qui se retourne et prend ses couleurs en même temps que la ville. */
function Emblem({ id, label, painted, engraved, near, className }) {
  const face = 'absolute inset-0 transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(.3,.7,.2,1)]';
  return (
    <span role="img" aria-label={label} title={label} className={`relative inline-block shrink-0 aspect-[6/7] [perspective:500px] ${className}`}>
      {engraved && near && <span className={`${face} bg-signal ${painted ? 'opacity-0' : ''}`} style={{ mask: `url(${BASE}${id}-trait.webp) center / contain no-repeat`, WebkitMask: `url(${BASE}${id}-trait.webp) center / contain no-repeat`, transform: painted ? 'rotateY(180deg)' : 'none' }} />}
      {near && <img loading="lazy" decoding="async" src={`${BASE}${id}.webp`} alt="" width="320" height="373" className={`${face} h-full w-full object-contain ${painted ? '' : 'opacity-0'}`} style={{ transform: painted ? 'none' : 'rotateY(-180deg)' }} />}
    </span>
  );
}

/** Une entreprise, une école ou une langue. Dans la version animée, un trait de lumière la relie à sa ville. */
function Link({ name, place, logo, look }) {
  const wide = look.logo[/insarouen|INSA_|idea-/.test(logo || '') ? 0 : /ama|fnac/.test(logo || '') ? 1 : 2];
  return (
    <li data-link="" className={`flex items-center gap-2.5 rounded-2xl bg-card shadow-float text-text ${look.chip} ${logo ? 'p-1' : look.tight ? 'px-3' : 'px-4'}`}>
      {logo && <img loading="lazy" decoding="async" src={`${import.meta.env.BASE_URL}logos/${logo}`} alt="" className={`h-full rounded-xl bg-white object-contain p-1 ${wide}`} />}
      <span className={logo ? (look.named ? 'pr-3' : 'sr-only') : ''}><span dir="auto" className="font-medium">{name}</span>{place && <span className="text-muted">, {place}</span>}</span>
    </li>
  );
}

function City({ city, painted, look = LOOK.page, engraved, near = true }) {
  const [country, region] = city.emblems, emblem = { painted, engraved, near, className: look.emblem };
  return (
    <>
      <h3 className={`flex items-center whitespace-nowrap font-semibold tracking-display leading-none text-text ${look.name}`}><Emblem {...country} {...emblem} />{city.name}<Emblem {...region} {...emblem} /></h3>
      <p className={look.region}>{city.region}</p>
      <p className={`font-semibold text-text text-balance ${look.fact}`}>{city.fact}</p>
      {look.see && <p className={`text-pretty ${look.see}`}>{city.see}</p>}
      {city.links.length > 0 && <ul className={`flex flex-wrap ${look.list}`}>{city.links.map((l) => <Link key={l.name} {...l} look={look} />)}</ul>}
    </>
  );
}

/** Ce que ce réseau a déjà produit, en trois chiffres tirés du parcours. */
const Proof = ({ items, tight, row, className }) => (
  <ul className={`flex ${row ? 'flex-row gap-x-6' : 'flex-col gap-x-12 gap-y-3 md:flex-row md:flex-wrap'} ${className}`}>{items.map(([n, label]) => <li key={n} className={`flex items-center gap-3 ${tight ? '' : 'md:gap-4'} ${row ? 'min-w-0 flex-1' : ''}`}><span className={`shrink-0 font-semibold tracking-display text-text tabular-nums ${tight ? 'text-[1.6rem]' : 'text-[1.75rem] md:text-5xl'}`}>{n}</span><span className={`text-text/80 text-balance ${tight ? 'text-sm leading-tight' : 'text-[0.9375rem] md:text-lg leading-snug md:max-w-[13.5rem]'}`}>{label}</span></li>)}</ul>
);

/** Version sans mouvement : le panorama en couleurs, puis les cinq villes et leurs liens. C'est aussi celle que lisent les robots. */
function Fixed({ t, theme }) {
  return (
    <Section id="cities">
      <Heading>{t.title}</Heading>
      <div className="overflow-x-auto no-scrollbar -mx-5 md:mx-0" tabIndex={0} role="group" aria-label={t.title}>
        <img loading="lazy" decoding="async" src={`${BASE}villes-${theme === 'dark' ? 'nuit' : 'jour'}.webp`} alt={t.art} width="2580" height="705" className="h-[300px] md:h-auto w-auto max-w-none md:w-full" />
      </div>
      <ul className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{t.cities.map((c) => <li key={c.name}><City city={c} painted /></li>)}</ul>
      <Proof items={t.proof} className="mt-16" />
    </Section>
  );
}

/** Le panorama se parcourt en défilant : chaque ville passe seule de la gravure à la scène 3D en couleurs. */
function Live({ t, onFail }) {
  const root = useRef(null), stage = useRef(null), engine = useRef(null);
  const [{ step, painted }, setView] = useState({ step: 0, painted: 0 }), [places, setPlaces] = useState(null), [near, setNear] = useState(false);
  const theme = useTheme(), layout = useLayout(), look = LOOK[layout];

  useEffect(() => {
    let alive = true, canvas, sky;
    const approach = new IntersectionObserver(([v]) => {
      if (!v.isIntersecting) return; approach.disconnect(); setNear(true);
      import('./cities/engine').then(({ panorama }) => {
        if (!alive) return;
        canvas = document.createElement('canvas'); sky = document.createElement('canvas');
        for (const c of [canvas, sky]) { c.className = 'absolute inset-0 h-full w-full'; stage.current.append(c); }
        canvas.style.cssText = 'opacity:0;transition:opacity .8s'; canvas.addEventListener('gone', onFail);
        const progress = () => { const r = root.current.getBoundingClientRect(); return Math.min(6, Math.max(0, (-r.top / Math.max(1, r.height - innerHeight)) * 6)); };
        engine.current = panorama({ canvas, sky, base: BASE, dark: currentTheme() === 'dark', still: false, progress, onWave: (a, b) => setView({ step: a, painted: b }), links: (i) => root.current.querySelectorAll(`[data-city="${i}"] [data-link]`), room: (i) => { const el = root.current.querySelector(`[data-city="${i}"]`); return el.offsetTop + el.offsetHeight; } });
        const place = () => setPlaces(innerWidth >= 900 && innerHeight >= 560 ? t.cities.map((_, i) => engine.current.middle(i)) : null); place(); addEventListener('resize', place); engine.current.place = place;
        engine.current.ready.then(() => { canvas.style.opacity = 1; }).catch(onFail);
      }).catch(onFail);
    }, { rootMargin: '200% 0px' });
    approach.observe(root.current);
    return () => { alive = false; approach.disconnect(); if (engine.current) { removeEventListener('resize', engine.current.place); engine.current.stop(); engine.current = null; } canvas?.remove(); sky?.remove(); };
  }, []);
  useEffect(() => { engine.current?.dress(theme === 'dark'); }, [theme]);
  useEffect(() => { engine.current?.forget(); }, [t, layout]);

  const go = (i) => { const r = root.current.getBoundingClientRect(); window.scrollTo({ top: window.scrollY + r.top + ((i + 1) / 6) * (r.height - innerHeight), behavior: 'smooth' }); };
  const whole = step === 0 || step === 6, fade = (on) => `transition-[opacity,transform] duration-700 ease-out ${on ? '' : 'opacity-0 pointer-events-none'}`;
  return (
    <section id="cities" ref={root} aria-label={t.title} className="relative h-[720svh] print:hidden">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div ref={stage} role="img" aria-label={t.art} className="absolute inset-0" />
        <div className={`wrap absolute inset-x-0 ${look.head} ${fade(step === 0)}`}>
          <h2 className={`${look.title} font-semibold tracking-display leading-[1.05] text-text text-balance`}>{t.title}</h2>
          <p className={`${look.intro} text-muted text-balance`}>{t.intro}</p>
        </div>
        <div className={`wrap absolute inset-x-0 ${look.head} ${fade(step === 6)}`}>
          <p className={`${look.end} font-semibold tracking-display leading-[1.05] text-text text-balance`}>{t.end}</p>
          <Proof items={t.proof} tight={look.tight} row={layout === 'low'} className={look.proof} />
        </div>
        <ol>
          {t.cities.map((c, i) => (
            <li key={c.name} data-city={i} className={`wrap absolute inset-x-0 ${look.box} ${fade(step === i + 1)} ${step === i + 1 ? '' : step > i + 1 ? '-translate-y-6' : 'translate-y-6'}`}>
              <div className={look.text}><City city={c} painted={painted > i} look={look} engraved near={near} /></div>
            </li>
          ))}
        </ol>
        <div className={`absolute inset-x-0 ${layout === 'side' ? 'bottom-[10svh]' : 'bottom-[max(1rem,6svh)]'} ${fade(step === 6 || (whole && places))}`}>
          <ul className={places ? 'relative h-11' : `flex flex-wrap justify-center px-14 ${look.tight ? 'gap-1.5' : 'gap-2'}`}>
            {t.cities.map((c, i) => (
              <li key={c.name} className={places ? 'absolute -translate-x-1/2' : ''} style={places ? { left: `${places[i] * 100}%` } : undefined}>
                <button type="button" tabIndex={step === 6 || (whole && places) ? 0 : -1} onClick={() => go(i)} className={`focus-ring min-h-11 rounded-full px-4 font-medium text-text hover:text-signal ${places ? 'text-lg xl:text-xl [@media(max-height:859px)]:bg-card/80 [@media(max-height:859px)]:shadow-float [@media(max-height:859px)]:backdrop-blur-xl' : `bg-card/85 shadow-float backdrop-blur-xl ${look.tight ? 'text-sm' : 'text-base'}`}`}>{c.name}</button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default function Cities({ lang }) {
  const still = useStill(), theme = useTheme(), [failed, setFailed] = useState(false), t = citiesText(lang);
  return still || failed ? <Fixed t={t} theme={theme} /> : <Live t={t} onFail={() => setFailed(true)} />;
}
