import React, { useEffect, useRef, useState } from 'react';
import { Heading, Section, useStill } from './ui';
import { citiesText } from './cities/text';
import { currentTheme, useTheme } from './theme';

const BASE = `${import.meta.env.BASE_URL}villes/`;

/** Emblème gravé, qui se retourne et prend ses couleurs en même temps que la ville. */
function Emblem({ id, label, painted, className }) {
  const face = 'absolute inset-0 transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(.3,.7,.2,1)]';
  return (
    <span role="img" aria-label={label} title={label} className={`relative inline-block shrink-0 aspect-[6/7] [perspective:500px] ${className}`}>
      <span className={`${face} bg-signal ${painted ? 'opacity-0' : ''}`} style={{ mask: `url(${BASE}${id}-trait.webp) center / contain no-repeat`, WebkitMask: `url(${BASE}${id}-trait.webp) center / contain no-repeat`, transform: painted ? 'rotateY(180deg)' : 'none' }} />
      <img src={`${BASE}${id}.webp`} alt="" width="320" height="373" loading="lazy" decoding="async" className={`${face} h-full w-full object-contain ${painted ? '' : 'opacity-0'}`} style={{ transform: painted ? 'none' : 'rotateY(-180deg)' }} />
    </span>
  );
}

/** Une entreprise, une école ou une langue. Dans la version animée, un trait de lumière la relie à sa ville. */
function Link({ name, place, logo, big }) {
  const wide = /insarouen|INSA_|idea-|planet-/.test(logo || '') ? 'w-[4.75rem] md:w-24' : /ama|fnac/.test(logo || '') ? 'w-9 md:w-[4.25rem]' : 'w-9 md:w-11';
  return (
    <li data-link="" className={`flex items-center gap-2.5 rounded-2xl bg-card shadow-float text-text ${big ? 'h-10 md:h-12 text-[0.9375rem] md:text-base' : 'h-11 text-[0.9375rem]'} ${logo ? 'p-1' : 'px-4'}`}>
      {logo && <img src={`${import.meta.env.BASE_URL}logos/${logo}`} alt="" loading="lazy" decoding="async" className={`h-full rounded-xl bg-white object-contain p-1 ${wide}`} />}
      <span className={logo ? (big ? 'sr-only min-[900px]:not-sr-only min-[900px]:pr-3' : 'pr-3') : ''}><span dir="auto" className="font-medium">{name}</span>{place && <span className="text-muted">, {place}</span>}</span>
    </li>
  );
}

function City({ city, painted, big }) {
  const [country, region] = city.emblems, size = big ? 'w-11 md:w-[4.25rem]' : 'w-9';
  return (
    <>
      <h3 className={`flex items-center gap-2.5 md:gap-4 font-semibold tracking-display leading-none text-text ${big ? 'justify-center min-[900px]:justify-start text-[2.4rem] md:text-[4rem]' : 'text-3xl'}`}>
        <Emblem {...country} painted={painted} className={size} />{city.name}<Emblem {...region} painted={painted} className={size} />
      </h3>
      <p className={big ? 'mt-2 md:mt-5 text-base md:text-lg text-text/75 min-[900px]:text-muted' : 'mt-3 text-base text-muted'}>{city.region}</p>
      <p className={`font-semibold text-text text-balance ${big ? 'mt-1.5 md:mt-4 text-lg md:text-[1.75rem] leading-snug md:leading-tight tracking-[-0.018em]' : 'mt-1 text-xl leading-snug'}`}>{city.fact}</p>
      <p className={`text-pretty ${big ? 'mt-3 text-lg leading-relaxed text-muted hidden min-[900px]:block' : 'mt-2 text-base leading-relaxed text-muted'}`}>{city.see}</p>
      {city.links.length > 0 && <ul className={`flex flex-wrap gap-2 ${big ? 'mt-3 md:mt-6 justify-center min-[900px]:justify-start' : 'mt-4'}`}>{city.links.map((l) => <Link key={l.name} {...l} big={big} />)}</ul>}
    </>
  );
}

/** Ce que ce réseau a déjà produit, en trois chiffres tirés du parcours. */
const Proof = ({ items, className }) => (
  <ul className={`flex flex-col gap-x-12 gap-y-3 md:flex-row md:flex-wrap ${className}`}>{items.map(([n, label]) => <li key={n} className="flex items-center gap-3 md:gap-4"><span className="shrink-0 text-[1.75rem] md:text-5xl font-semibold tracking-display text-text tabular-nums">{n}</span><span className="text-[0.9375rem] md:text-lg leading-snug text-text/80 md:max-w-[13.5rem]">{label}</span></li>)}</ul>
);

/** Version sans mouvement : le panorama en couleurs, puis les cinq villes et leurs liens. C'est aussi celle que lisent les robots. */
function Fixed({ t, theme }) {
  return (
    <Section id="cities">
      <Heading>{t.title}</Heading>
      <div className="overflow-x-auto no-scrollbar -mx-5 md:mx-0" tabIndex={0} role="group" aria-label={t.title}>
        <img src={`${BASE}villes-${theme === 'dark' ? 'nuit' : 'jour'}.webp`} alt={t.art} width="2580" height="705" loading="lazy" decoding="async" className="h-[300px] md:h-auto w-auto max-w-none md:w-full" />
      </div>
      <ul className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{t.cities.map((c) => <li key={c.name}><City city={c} painted /></li>)}</ul>
      <Proof items={t.proof} className="mt-16" />
    </Section>
  );
}

/** Le panorama se parcourt en défilant : chaque ville passe seule de la gravure à la scène 3D en couleurs. */
function Live({ t, onFail }) {
  const root = useRef(null), stage = useRef(null), engine = useRef(null);
  const [{ step, painted }, setView] = useState({ step: 0, painted: 0 }), [places, setPlaces] = useState(null);
  const theme = useTheme();

  useEffect(() => {
    let alive = true, canvas, sky;
    const near = new IntersectionObserver(([v]) => {
      if (!v.isIntersecting) return; near.disconnect();
      import('./cities/engine').then(({ panorama }) => {
        if (!alive) return;
        canvas = document.createElement('canvas'); sky = document.createElement('canvas');
        for (const c of [canvas, sky]) { c.className = 'absolute inset-0 h-full w-full'; stage.current.append(c); }
        canvas.style.cssText = 'opacity:0;transition:opacity .8s'; canvas.addEventListener('gone', onFail);
        const progress = () => { const r = root.current.getBoundingClientRect(); return Math.min(6, Math.max(0, (-r.top / Math.max(1, r.height - innerHeight)) * 6)); };
        engine.current = panorama({ canvas, sky, base: BASE, dark: currentTheme() === 'dark', still: false, progress, onWave: (a, b) => setView({ step: a, painted: b }), links: (i) => root.current.querySelectorAll(`[data-city="${i}"] [data-link]`) });
        const place = () => setPlaces(innerWidth >= 900 ? t.cities.map((_, i) => engine.current.middle(i)) : null); place(); addEventListener('resize', place); engine.current.place = place;
        engine.current.ready.then(() => { canvas.style.opacity = 1; }).catch(onFail);
      }).catch(onFail);
    }, { rootMargin: '150% 0px' });
    near.observe(root.current);
    return () => { alive = false; near.disconnect(); if (engine.current) { removeEventListener('resize', engine.current.place); engine.current.stop(); engine.current = null; } canvas?.remove(); sky?.remove(); };
  }, []);
  useEffect(() => { engine.current?.dress(theme === 'dark'); }, [theme]);

  const go = (i) => { const r = root.current.getBoundingClientRect(); window.scrollTo({ top: window.scrollY + r.top + ((i + 1) / 6) * (r.height - innerHeight), behavior: 'smooth' }); };
  const whole = step === 0 || step === 6, fade = (on) => `transition-[opacity,transform] duration-700 ease-out ${on ? '' : 'opacity-0 pointer-events-none'}`;
  return (
    <section id="cities" ref={root} aria-label={t.title} className="relative h-[720svh] print:hidden">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div ref={stage} role="img" aria-label={t.art} className="absolute inset-0" />
        <div className={`wrap absolute inset-x-0 top-[13svh] md:top-[12svh] ${fade(step === 0)}`}>
          <h2 className="text-[2.75rem] md:text-7xl font-semibold tracking-display leading-[1.05] text-text text-balance">{t.title}</h2>
          <p className="mt-3 text-xl md:text-2xl text-muted text-balance">{t.intro}</p>
        </div>
        <div className={`wrap absolute inset-x-0 top-[11svh] md:top-[12svh] ${fade(step === 6)}`}>
          <p className="text-[2.25rem] md:text-6xl font-semibold tracking-display leading-[1.05] text-text text-balance">{t.end}</p>
          <Proof items={t.proof} className="mt-5 md:mt-7 " />
        </div>
        <ol>
          {t.cities.map((c, i) => (
            <li key={c.name} data-city={i} className={`wrap absolute inset-x-0 top-[11svh] min-[900px]:top-[20svh] ${fade(step === i + 1)} ${step === i + 1 ? '' : step > i + 1 ? '-translate-y-6' : 'translate-y-6'}`}>
              <div className="mx-auto min-[900px]:mx-0 max-w-[30rem] min-[900px]:w-[38%] min-[900px]:max-w-[32rem] text-center min-[900px]:text-left"><City city={c} painted={painted > i} big /></div>
            </li>
          ))}
        </ol>
        <div className={`absolute inset-x-0 bottom-[6svh] min-[900px]:bottom-[10svh] ${fade(step === 6 || (whole && places))}`}>
          <ul className={places ? 'relative h-11' : 'flex flex-wrap justify-center gap-2 px-14'}>
            {t.cities.map((c, i) => (
              <li key={c.name} className={places ? 'absolute -translate-x-1/2' : ''} style={places ? { left: `${places[i] * 100}%` } : undefined}>
                <button type="button" tabIndex={step === 6 || (whole && places) ? 0 : -1} onClick={() => go(i)} className={`focus-ring min-h-11 rounded-full px-4 font-medium text-text hover:text-signal ${places ? 'text-lg xl:text-xl' : 'bg-card/85 shadow-float backdrop-blur-xl text-base'}`}>{c.name}</button>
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
