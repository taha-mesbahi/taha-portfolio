import React, { useEffect, useRef } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import { draw, layOut, loadShapes, runScene } from './dots';

/* L'accueil et les chiffres clés partagent les mêmes points : au défilement, ils dessinent l'objet dont on parle. */

const SHAPES = ['cloud', 'register', 'kiosk', 'truck', 'motor', 'search', 'chip'];
const STORY = {
  fr: {
    label: 'Chiffres clés',
    steps: [
      { from: 0, to: 35, suffix: ' ans', title: 'de logiciel métier, mis en conformité NF525', text: 'Je mène la conformité d’un logiciel vieux de 35 ans, avec toute sa complexité. Je développe aussi Hélios Caisse, un encaissement multi-caisses et multi-magasins centralisé, et Hélios Pulse, qui supervise tous les sites.', where: 'IDEA Informatique, depuis 2026' },
      { from: 0, to: 40, suffix: '+', title: 'fast-foods équipés en France', text: 'Caisses et bornes Android, écrans de cuisine, sites de commande et tableaux de bord, conçus et développés de A à Z.', where: 'MS Food, 2025 à 2026', link: ['#sites', 'Voir trois de leurs sites'] },
      { from: 0, to: 700, suffix: '+', title: 'dépanneurs dans le réseau', text: 'Une plateforme qui répartit les demandes et diffuse les alertes SOS en temps réel, sur Google Cloud.', where: 'Jdepann&Go, 2026' },
      { from: 0, to: 80, prefix: '−', suffix: ' %', title: 'd’erreurs dans une usine de moteurs électriques', text: 'Avec des tableaux de bord en temps réel : réapprovisionnement 37\u00a0% plus rapide et plus de 130\u00a0k€ économisés par an. Disponibilité des équipements passée de 54 à 92\u00a0%.', where: 'Ampere, groupe Renault, 2023 à 2025' },
      { from: 0, to: 10, suffix: ' To', title: 'fouillés en moins de 100 ms', text: 'Un moteur de recherche inspiré des SIEM, avec Quickwit, Tantivy et Elasticsearch, sur des disques durs ordinaires. La même recherche prenait des heures.', where: 'Projet personnel' },
      { from: 16.3, to: 6.2, decimals: 1, suffix: ' Gio', title: 'pour un modèle d’IA de 30 milliards de paramètres', text: 'Au lieu de 16,3 Gio. Le prix à payer est la vitesse : 27 tokens par seconde au lieu de 113.', where: 'Silex, open source, 2026' },
    ],
  },
  en: {
    label: 'Key numbers',
    steps: [
      { from: 0, to: 35, suffix: ' years', title: 'of business software, made NF525 compliant', text: 'I lead compliance with the French fiscal standard for a 35-year-old product, with all its complexity. I also build Hélios Caisse, a centralized point of sale for many registers and stores, and Hélios Pulse, which monitors every site.', where: 'IDEA Informatique, since 2026' },
      { from: 0, to: 40, suffix: '+', title: 'fast-food restaurants equipped in France', text: 'Android tills and kiosks, kitchen screens, ordering websites and dashboards, designed and built end to end.', where: 'MS Food, 2025 to 2026', link: ['#sites', 'See three of their websites'] },
      { from: 0, to: 700, suffix: '+', title: 'recovery drivers in the network', text: 'A platform that dispatches requests and broadcasts SOS alerts in real time, on Google Cloud.', where: 'Jdepann&Go, 2026' },
      { from: 0, to: 80, prefix: '−', suffix: '%', title: 'errors in an electric motor plant', text: 'With real-time dashboards: restocking 37% faster and over €130K saved per year. Equipment availability rose from 54% to 92%.', where: 'Ampere, Renault Group, 2023 to 2025' },
      { from: 0, to: 10, suffix: ' TB', title: 'searched in under 100 ms', text: 'A SIEM-inspired search engine built with Quickwit, Tantivy and Elasticsearch, on ordinary hard drives. The same search used to take hours.', where: 'Personal project' },
      { from: 16.3, to: 6.2, decimals: 1, suffix: ' GiB', title: 'to run a 30-billion-parameter AI model', text: 'Instead of 16.3 GiB. The cost is speed: 27 tokens per second instead of 113.', where: 'Silex, open source, 2026' },
    ],
  },
};

function Dots({ story }) {
  const canvas = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    let stop, alive = true, layouts = [], shown = -1;
    // Position continue entre les blocs : 0 sur l'accueil, 1 sur le premier chiffre, etc.
    const target = () => {
      const wide = window.innerWidth >= 1024, line = window.innerHeight * (wide ? 0.5 : 0.66);
      const at = [...story.current.querySelectorAll('[data-step]')].map((b, i) => { const q = b.getBoundingClientRect(); return i ? q.top + q.height / 2 : q.top + Math.min(q.height / 2, line); });
      if (line <= at[0]) return 0;
      for (let i = 1; i < at.length; i++) if (line < at[i]) return i - 1 + (line - at[i - 1]) / (at[i] - at[i - 1]);
      return at.length - 1;
    };
    loadShapes().then((data) => {
      if (!alive) return;
      stop = runScene(canvas.current, (w, h) => { layouts = layOut(data, SHAPES, w, h, window.innerWidth >= 1024 ? 0 : 72); }, (ctx, w, h, time, dt) => {
        const goal = reduced ? Math.round(target()) : target();
        shown = shown < 0 || reduced ? goal : shown + (goal - shown) * (1 - Math.exp(-dt / 90));
        const i = Math.min(SHAPES.length - 2, Math.floor(shown)), t = Math.max(0, Math.min(1, (shown - i - 0.26) / 0.48));
        draw(ctx, w, h, layouts[i], layouts[i + 1], t, time, reduced);
      });
    });
    return () => { alive = false; stop?.(); };
  }, [reduced, story]);
  return <canvas ref={canvas} aria-hidden="true" className="block w-full h-full" />;
}

function Count({ step, lang }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, margin: '0px 0px -25% 0px' });
  const show = (v) => `${step.prefix || ''}${v.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', { minimumFractionDigits: step.decimals || 0, maximumFractionDigits: step.decimals || 0 })}${step.suffix || ''}`;
  useEffect(() => {
    if (!ref.current) return undefined;
    if (reduced) { ref.current.textContent = show(step.to); return undefined; }
    if (!inView) { ref.current.textContent = show(step.from); return undefined; }
    const run = animate(step.from, step.to, { duration: 1.3, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => { if (ref.current) ref.current.textContent = show(v); } });
    return () => run.stop();
  }, [inView, reduced, lang]);
  return (
    <>
      <span className="sr-only">{show(step.to)} </span>
      <span ref={ref} aria-hidden="true" className="block whitespace-nowrap tabular-nums text-7xl sm:text-8xl xl:text-9xl font-semibold tracking-tight text-text leading-none">{show(step.to)}</span>
    </>
  );
}

/** `children` est le texte d'accueil : il partage la scène avec les chiffres. */
export default function ImpactStory({ lang, children }) {
  const t = STORY[lang];
  const story = useRef(null);
  const go = (e, id) => { e.preventDefault(); document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' }); };
  return (
    <div ref={story} className="relative mb-20 lg:mb-24 lg:grid lg:grid-cols-2 lg:gap-10">
      <div className="sticky top-0 z-10 h-[36svh] -mx-4 md:-mx-8 bg-gradient-to-b from-ink from-90% to-transparent pointer-events-none lg:order-2 lg:mx-0 lg:h-screen lg:bg-none print:hidden">
        <Dots story={story} />
      </div>
      <div className="lg:order-1">
        <section id="about" data-step="0" className="flex flex-col justify-center pt-5 pb-[16svh] lg:min-h-screen lg:py-24">{children}</section>
        <section id="impact" aria-label={t.label}>
          {t.steps.map((step, i) => (
            <div key={i} data-step={i + 1} className="flex flex-col justify-center min-h-[62svh] lg:min-h-[88vh] print:min-h-0 print:py-4">
              <h2>
                <Count step={step} lang={lang} />
                <span className="block mt-3 text-xl md:text-2xl text-text font-medium max-w-md">{step.title}</span>
              </h2>
              <p className="mt-3 text-base md:text-lg text-text/85 leading-relaxed max-w-md">{step.text}</p>
              <p className="mt-3 text-base text-signal">{step.where}</p>
              {step.link && <a href={step.link[0]} onClick={(e) => go(e, step.link[0])} className="mt-2 w-fit text-base text-text underline decoration-1 underline-offset-4 decoration-signal/50 hover:decoration-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal">{step.link[1]}</a>}
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
