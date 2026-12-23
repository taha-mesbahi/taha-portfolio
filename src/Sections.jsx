import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, FileText } from 'lucide-react';
import FooterName from './FooterName';
import { PrivacyLink } from './Consent';
import { hue, Reveal, Stage } from './Objects';
import { Heading, Section } from './ui';
import Compare from './Compare';
import { Shot, useViewer } from './Shots';

const asset = (path) => import.meta.env.BASE_URL + path.replace(/^\/+/, '');

// ---------- Open source : des cartes qui se recouvrent au défilement ----------

/** Au clavier, une carte recouverte par la suivante revient à sa place dans la page. */
function uncover(e) {
  if (!e.target.matches(':focus-visible')) return;
  const card = e.currentTarget; card.style.position = 'static'; const top = card.getBoundingClientRect().top + window.scrollY - 100; card.style.position = '';
  window.scrollTo({ top });
}

const Out = ({ href, name, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="link focus-ring inline-flex items-center gap-1 text-lg">{children}<span className="sr-only"> {name}</span><ArrowUpRight size={18} aria-hidden="true" /></a>;

export function OpenSource({ title, t, lang, items }) {
  const [enlarge, viewer] = useViewer(lang);
  return (
    <Section id="open-source" tinted>
      <Heading>{title}</Heading>
      {items.map((p, i) => (
        <article key={p.name} onFocusCapture={uncover} style={{ '--top': `${92 + i * 22}px` }} className="mb-6 lg:mb-[24vh] last-of-type:mb-0 lg:sticky lg:top-[var(--top)] overflow-hidden rounded-[28px] md:rounded-[36px] bg-card shadow-card grid lg:grid-cols-[1.1fr_1fr] items-center lg:min-h-[500px]">
          {p.captures
            ? <div className="px-6 pt-8 pb-8 md:px-12 md:pt-12 lg:py-14 lg:pr-6"><Compare light={asset('aircard/app-light.webp')} dark={asset('aircard/app-dark.webp')} width={900} height={708} alt={p.captures.app} label={p.captures.slide} /></div>
            : <Reveal name={p.object} className="h-64 sm:h-80 lg:h-[500px]" />}
          <div className="px-7 pb-9 md:px-12 lg:py-12 lg:pl-2 lg:pr-14">
            <h3 className="text-4xl md:text-5xl font-semibold tracking-display text-text">{p.name}</h3>
            <p className="mt-4 text-[1.0625rem] md:text-xl leading-relaxed text-muted">{p.description}</p>
            <p className="mt-5 text-base text-text">{p.stack.join(', ')}</p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
              {p.site && <Out href={p.site} name={p.name}>{t.viewSite}</Out>}
              <Out href={p.url} name={p.name}>{t.viewCode}</Out>
              {p.app && <Out href={p.app} name={p.name}>{t.viewApp}</Out>}
            </div>
            {p.captures && <p className="mt-6 text-sm leading-relaxed text-muted">{p.captures.note}</p>}
          </div>
          {p.captures && (
            <div className="lg:col-span-2 bg-text/[0.035] px-6 py-10 md:px-12 md:py-14">
              <h4 className="mb-7 text-2xl font-semibold tracking-[-0.018em] text-text">{p.captures.guide}</h4>
              <Shot lang={lang} frame="window" src={asset('aircard/guide-desktop.webp')} width={1200} height={3214} title={p.captures.desktop} alt={p.captures.desktop} onOpen={enlarge} />
            </div>
          )}
        </article>
      ))}
      {viewer}
    </Section>
  );
}

// ---------- Compétences : une grille, un objet par domaine ----------

export function Skills({ title, groups, objects }) {
  return (
    <Section id="skills" tinted>
      <Heading>{title}</Heading>
      <ul className="grid gap-4 md:gap-5 lg:grid-cols-6">
        {Object.entries(groups).map(([group, items], i) => {
          const large = i % 5 < 2;
          return (
            <li key={group} className={`${large ? 'lg:col-span-3' : 'lg:col-span-2'} grid grid-cols-[104px_1fr] sm:grid-cols-[180px_1fr] lg:flex lg:flex-col items-center lg:items-stretch gap-4 lg:gap-0 rounded-[24px] md:rounded-[30px] bg-card shadow-card p-4 lg:p-0`}>
              <Reveal name={objects[i]} fill={0.84} className={`h-[104px] sm:h-[180px] ${large ? 'lg:h-[320px]' : 'lg:h-[240px]'}`} />
              <div className="lg:px-8 lg:pb-9">
                <h3 className="text-xl md:text-2xl font-semibold tracking-[-0.018em] text-text">{group}</h3>
                <p className="mt-1.5 lg:mt-2.5 text-base md:text-[1.0625rem] leading-relaxed text-muted">{items.join(', ')}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

// ---------- Parcours et certifications : l'objet et le chiffre changent quand un bloc passe au centre ----------

/** Rang de l'élément [data-rank] qui croise le milieu de l'écran. */
function useActive(count) {
  const [active, setActive] = useState(0);
  const list = useRef(null);
  useEffect(() => {
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(Number(e.target.dataset.rank)); }), { rootMargin: '-45% 0px -55% 0px' });
    list.current.querySelectorAll('[data-rank]').forEach((el) => seen.observe(el));
    return () => seen.disconnect();
  }, [count]);
  return [active, list];
}

function RollingNumber({ value, style }) {
  if (import.meta.env.SSR) return null;
  return (
    <div aria-hidden="true" style={style} className="flex h-[1em] overflow-hidden text-[5.5rem] xl:text-[6.5rem] leading-none font-semibold tracking-[-0.05em] tabular-nums transition-colors duration-700">
      {String(value).split('').map((d, i, all) => (
        <span key={all.length - i} className="flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none" style={{ transform: `translateY(-${d}em)` }}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <span key={n} data-n={n} className="h-[1em] before:content-[attr(data-n)]" />)}
        </span>
      ))}
    </div>
  );
}

const Logo = ({ name, logo }) => {
  const [failed, setFailed] = useState(false);
  if (!logo || failed) return null;
  return <img src={asset(logo)} alt="" loading="lazy" onError={() => setFailed(true)} className="h-11 w-11 rounded-xl bg-white object-contain p-1.5 shrink-0 shadow-float" />;
};

/** Colonne fixe à gauche, liste à droite. */
function Rail({ objects, value, title, note, list, active, children }) {
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-20">
      <div className="hidden lg:block">
        <div className="sticky top-[max(5.5rem,calc(50vh-22rem))]">
          <Stage names={objects} active={active} className="h-[min(50vh,480px)]" />
          <div className="mt-4"><RollingNumber value={value} style={hue(objects[active])} /></div>
          <p className="mt-3 text-2xl font-semibold tracking-[-0.018em] text-text">{title}</p>
          {note && <p className="mt-1 text-lg text-muted">{note}</p>}
        </div>
      </div>
      <ol ref={list}>{children}</ol>
    </div>
  );
}
const step = (on) => `py-10 md:py-16 first:pt-0 border-b border-line last:border-0 transition-opacity duration-700 motion-reduce:transition-none ${on ? '' : 'lg:opacity-35 lg:hover:opacity-100 lg:focus-within:opacity-100'}`;

/** Suite repliable. */
const More = ({ label, less, children }) => (
  <details className="group mt-5">
    <summary className="focus-ring flex w-fit cursor-pointer list-none items-center gap-1.5 rounded-full bg-text/[0.06] px-4 py-2.5 text-base font-medium text-text hover:bg-text/10 [&::-webkit-details-marker]:hidden">
      <span className="group-open:hidden">{label}</span><span className="hidden group-open:inline">{less}</span><ChevronDown size={18} aria-hidden="true" className="transition-transform duration-300 group-open:rotate-180" />
    </summary>
    <div className="mt-4">{children}</div>
  </details>
);
const Bullets = ({ items }) => <ul className="space-y-3 text-[1.0625rem] md:text-lg leading-relaxed text-text/85 list-disc pl-5 marker:text-muted">{items.map((b) => <li key={b}>{b}</li>)}</ul>;

export function Experience({ title, more, less, items }) {
  const [active, list] = useActive(items.length), now = items[active];
  return (
    <Section id="experience">
      <Heading>{title}</Heading>
      <Rail objects={items.map((j) => j.shape)} value={now.year} title={now.company} note={now.period} list={list} active={active}>
        {items.map((job, i) => (
          <li key={job.company} data-rank={i} className={step(i === active)}>
            <Reveal name={job.shape} className="lg:hidden h-60 mb-4" />
            <div className="flex items-start gap-4">
              <Logo name={job.company} logo={job.logo} />
              <div>
                <h3 className="text-2xl md:text-[1.75rem] font-semibold tracking-[-0.018em] text-text leading-tight text-balance">{job.role}</h3>
                <p className="mt-1.5 text-[1.0625rem] text-muted">{job.link ? <a href={job.link} target="_blank" rel="noopener noreferrer" className="link focus-ring">{job.company}</a> : <span className="font-medium text-text">{job.company}</span>}, {job.location}</p>
                <p className="text-[1.0625rem] text-muted lg:hidden">{job.period}</p>
              </div>
            </div>
            <div className="mt-6"><Bullets items={job.bullets.slice(0, 3)} /></div>
            {job.bullets.length > 3 && <More label={more(job.bullets.length - 3)} less={less}><Bullets items={job.bullets.slice(3)} /></More>}
          </li>
        ))}
      </Rail>
    </Section>
  );
}

function Certificate({ item: [name, org, year, until], valid }) {
  return (
    <li className="flex items-baseline justify-between gap-6 border-b border-line py-3.5 last:border-0">
      <span><span className="block text-[1.0625rem] md:text-lg leading-snug text-text">{name}</span><span className="block text-base text-muted">{[org, until && valid(until)].filter(Boolean).join(', ')}</span></span>
      {year && <span className="text-base text-muted tabular-nums">{year}</span>}
    </li>
  );
}

export function Certifications({ title, more, less, valid, lang, groups }) {
  const [active, list] = useActive(groups.length);
  return (
    <Section id="certifications">
      <Heading>{title(groups.reduce((n, g) => n + g.items.length, 0))}</Heading>
      <Rail objects={groups.map((g) => g.shape)} value={groups[active].items.length} title={groups[active][lang]} list={list} active={active}>
        {groups.map((g, i) => (
          <li key={g.shape} data-rank={i} className={step(i === active)}>
            <Reveal name={g.shape} className="lg:hidden h-60 mb-4" />
            <h3 className="mb-3 text-2xl md:text-[1.75rem] font-semibold tracking-[-0.018em] text-text">{g[lang]}</h3>
            <ul>{g.items.slice(0, 5).map((c) => <Certificate key={c[0]} item={c} valid={valid} />)}</ul>
            {g.items.length > 5 && <More label={more(g.items.length - 5)} less={less}><ul>{g.items.slice(5).map((c) => <Certificate key={c[0]} item={c} valid={valid} />)}</ul></More>}
          </li>
        ))}
      </Rail>
    </Section>
  );
}

// ---------- Projets (Firestore) ----------

const PROJECT_OBJECTS = [[/leak|osint|recherche|search/i, 'search'], [/esd|cyber/i, 'shield'], [/clogis|atelier|workshop/i, 'shelf'], [/trading|signa/i, 'candles'], [/foodeo|pos|caisse|food/i, 'register'], [/stock|wms|crm/i, 'pallet'], [/ia\b|ai\b|llm/i, 'chip'], [/data|kpi/i, 'chart']];
const objectFor = (p) => PROJECT_OBJECTS.find(([test]) => test.test(p.name))?.[1] || 'code';

/** Tant que l'image du projet ne répond pas, l'objet tient sa place. */
function Project({ p, lang, openLightbox }) {
  const [media, setMedia] = useState(p.mainImageUrl ? 'loading' : 'ko');
  useEffect(() => { if (p.mainImageUrl) setMedia('loading'); }, [p.mainImageUrl]);
  const gallery = [p.mainImageUrl, ...(p.galleryUrls || [])].filter(Boolean);
  return (
    <li lang={p.lang === lang ? undefined : p.lang} className="mb-5 md:mb-6 flex flex-col break-inside-avoid overflow-hidden rounded-[24px] md:rounded-[32px] bg-card shadow-card">
      {media !== 'ok' && <Reveal name={objectFor(p)} className="h-60 md:h-72" />}
      {p.mainImageUrl && media !== 'ko' && (
        <button type="button" onClick={() => openLightbox(gallery, 0)} className={`${media === 'ok' ? 'block' : 'hidden'} w-full focus-ring`}>
          <img src={p.mainImageUrl} alt={p.name} onLoad={() => setMedia('ok')} onError={() => setMedia('ko')} className="w-full aspect-video object-cover" />
        </button>
      )}
      <div className="flex-1 px-6 pb-8 pt-2 md:px-9 md:pb-10">
        <h3 className="text-2xl md:text-[1.75rem] font-semibold leading-tight tracking-[-0.018em] text-text text-balance break-words">{p.name}</h3>
        <p className="mt-3 text-[1.0625rem] leading-relaxed text-muted">{p.description}</p>
        {p.impact?.length > 0 && <p className="mt-4 text-[1.0625rem] font-medium leading-relaxed text-text">{p.impact.join(', ')}</p>}
        {p.stack?.length > 0 && <p className="mt-3 text-base text-muted">{p.stack.join(', ')}</p>}
        {media === 'ok' && p.pdfs?.length > 0 && (
          <ul className="mt-4 space-y-1">
            {p.pdfs.map((pdf) => <li key={pdf.url}><a href={pdf.url} target="_blank" rel="noopener noreferrer" className="link focus-ring inline-flex items-center gap-2 text-base"><FileText size={16} aria-hidden="true" />{pdf.name}</a></li>)}
          </ul>
        )}
        {media === 'ok' && p.galleryUrls?.length > 0 && <button type="button" onClick={() => openLightbox(gallery, 0)} className="link focus-ring mt-3 text-base">{gallery.length} images</button>}
      </div>
    </li>
  );
}

export function Projects({ title, items, openLightbox, lang }) {
  return (
    <Section id="projects" tinted>
      <Heading>{title}</Heading>
      <ul className="md:columns-2 md:gap-6">{items.map((p) => <Project key={p.id} p={p} lang={lang} openLightbox={openLightbox} />)}</ul>
    </Section>
  );
}

// ---------- Formation ----------

export function Education({ title, schools }) {
  return (
    <Section id="education" tinted>
      <Heading>{title}</Heading>
      <div className="grid lg:grid-cols-[1fr_1.1fr] items-center overflow-hidden rounded-[28px] md:rounded-[36px] bg-card shadow-card">
        <Reveal name="cap" className="h-64 md:h-96 lg:h-[460px]" />
        <ul className="px-7 pb-4 md:px-12 lg:py-8 lg:pl-0">
          {schools.map((s) => (
            <li key={s.school} className="flex items-start gap-4 border-b border-line py-6 last:border-0">
              <Logo name={s.school} logo={s.logo} />
              <div><h3 className="text-xl md:text-2xl font-semibold tracking-[-0.018em] text-text">{s.school}</h3><p className="mt-0.5 text-[1.0625rem] text-muted">{s.degree}</p><p className="text-[1.0625rem] text-muted tabular-nums">{s.period}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

// ---------- Contact et pied de page ----------

export function Contact({ title, text, profile, lang, onAdmin }) {
  const rows = [
    ['WhatsApp', profile.phone, `https://wa.me/${profile.whatsapp}`],
    ['LinkedIn', 'tahamesbahi', profile.linkedin],
    ['GitHub', 'taha-mesbahi', profile.github],
  ];
  return (
    <div className="bg-panel">
      <Section id="contact">
        <Reveal name="letter" className="mb-8 h-64 md:h-[440px]" />
        <Heading center>{title}</Heading>
        <div className="-mt-6 md:-mt-12 text-center">
          <p className="mx-auto max-w-2xl text-xl md:text-2xl leading-relaxed text-muted text-balance">{text}</p>
          <a href={`mailto:${profile.email}`} className="focus-ring mt-9 inline-flex min-h-[56px] max-w-full items-center rounded-full bg-text px-6 sm:px-8 text-[1.0625rem] sm:text-xl font-medium text-ink transition-transform duration-300 hover:scale-[1.03] motion-reduce:transition-none">{profile.email}</a>
        </div>
        <ul className="mt-14 md:mt-20 grid gap-4 md:grid-cols-3">
          {rows.map(([name, value, url]) => (
            <li key={name}>
              <a href={url} target="_blank" rel="noopener noreferrer" className="focus-ring group flex items-center justify-between gap-4 rounded-[24px] bg-card px-7 py-6 shadow-card transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none">
                <span><span className="block text-xl font-semibold tracking-[-0.018em] text-text">{name}</span><span className="block text-[1.0625rem] text-muted">{value}</span></span><ArrowUpRight size={22} aria-hidden="true" className="shrink-0 text-muted group-hover:text-text" />
              </a>
            </li>
          ))}
        </ul>
      </Section>
      <footer className="wrap pb-28">
        <FooterName name={profile.name} />
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-base text-muted">
          <span>{profile.location}, {new Date().getFullYear()}</span>
          <PrivacyLink lang={lang} />
          <button type="button" onClick={onAdmin} className="link focus-ring print:hidden">Admin</button>
        </div>
      </footer>
    </div>
  );
}
