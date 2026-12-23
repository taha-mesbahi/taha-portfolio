import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, FileText } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import FooterName from './FooterName';
import { draw, layOut, loadShapes, runScene } from './dots';
import { PrivacyLink } from './Consent';

const link = 'underline decoration-1 underline-offset-4 decoration-signal/50 hover:decoration-signal hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal';
const asset = (path) => import.meta.env.BASE_URL + path.replace(/^\/+/, '');

const Heading = ({ children }) => <h2 className="text-4xl md:text-6xl font-semibold tracking-tight text-text mb-10 md:mb-16">{children}</h2>;

// ---------- Open source : trois panneaux qui se recouvrent au défilement ----------

export function OpenSource({ title, cta, items }) {
  return (
    <section id="open-source" className="py-20 md:py-28 scroll-mt-4">
      <Heading>{title}</Heading>
      {items.map((p, i) => (
        <article key={p.name} style={{ '--top': `${88 + i * 20}px` }} className="mb-5 lg:mb-[22vh] last:mb-0 lg:sticky lg:top-[var(--top)] rounded-3xl border border-line bg-panel p-6 md:p-10 lg:min-h-[440px] grid lg:grid-cols-[1.35fr_1fr] gap-8 lg:gap-14 items-center">
          <img src={asset(p.image)} alt="" loading="lazy" className="w-full h-auto" />
          <div>
            <h3 className="text-3xl md:text-4xl font-semibold tracking-tight text-text">{p.name}</h3>
            <p className="mt-4 text-base md:text-lg leading-relaxed text-text/85 max-w-prose">{p.description}</p>
            <p className="mt-4 text-sm text-muted">{p.stack.join(', ')}</p>
            <a href={p.url} target="_blank" rel="noopener noreferrer" className={`mt-6 inline-block text-base text-signal ${link}`}>{cta}<span className="sr-only"> {p.name}</span></a>
          </div>
        </article>
      ))}
    </section>
  );
}

// ---------- Compétences : un tableau à lire, pas un mur d'étiquettes ----------

export function Skills({ title, groups }) {
  return (
    <section id="skills" className="py-20 md:py-28 scroll-mt-4">
      <Heading>{title}</Heading>
      <dl className="border-t border-line">
        {Object.entries(groups).map(([group, items]) => (
          <div key={group} className="grid md:grid-cols-[minmax(200px,1fr)_3fr] gap-1 md:gap-10 border-b border-line py-5">
            <dt className="text-lg text-text font-medium">{group}</dt>
            <dd className="text-base md:text-lg leading-relaxed text-muted">{items.join(', ')}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// ---------- Parcours : l'objet du métier et l'année changent quand un poste passe au centre ----------

function ShapeStage({ names, active }) {
  const canvas = useRef(null), wanted = useRef(active);
  const reduced = useReducedMotion();
  wanted.current = active;
  useEffect(() => {
    let stop, alive = true, layouts, from, to, now = -1, t = 1;
    loadShapes().then((data) => {
      if (!alive) return;
      stop = runScene(canvas.current, (w, h) => { layouts = layOut(data, names, w, h, 0, 0.94); now = -1; }, (ctx, w, h, time, dt) => {
        if (now !== wanted.current) {
          // On repart de la position exacte des points, même au milieu d'un changement
          const next = layouts[wanted.current]; from = now < 0 || reduced ? next : { ...from, name: '', x: from.live.x.slice(), y: from.live.y.slice(), r: from.live.r.slice(), a: from.live.a.slice(), kind: from.live.kind.slice(), u: from.live.u.slice() };
          to = next; t = now < 0 || reduced ? 1 : 0; now = wanted.current;
          const n = next.x.length; from = { ...from, live: { x: new Float32Array(n), y: new Float32Array(n), r: new Float32Array(n), a: new Float32Array(n), kind: new Uint8Array(n), u: new Float32Array(n) } };
        }
        t = Math.min(1, t + dt / 950);
        draw(ctx, w, h, from, to, t, time, reduced, from.live);
      });
    });
    return () => { alive = false; stop?.(); };
  }, [reduced, names.join()]);
  return <canvas ref={canvas} aria-hidden="true" className="block w-full h-[min(46vh,460px)]" />;
}

/** Sur téléphone, l'objet se monte au fil du défilement, au-dessus de son sujet. */
function ShapeReveal({ name }) {
  const canvas = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    let stop, alive = true, pair;
    loadShapes().then((data) => {
      if (!alive) return;
      stop = runScene(canvas.current, (w, h) => { pair = layOut(data, ['cloud', name], w, h, 0, 0.96); }, (ctx, w, h, time) => {
        const top = canvas.current.getBoundingClientRect().top, vh = window.innerHeight;
        draw(ctx, w, h, pair[0], pair[1], reduced ? 1 : Math.max(0, Math.min(1, (vh * 0.92 - top) / (vh * 0.46))), time, reduced);
      });
    });
    return () => { alive = false; stop?.(); };
  }, [reduced, name]);
  return <canvas ref={canvas} aria-hidden="true" className="lg:hidden print:hidden block w-full h-56 mb-6" />;
}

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

function RollingNumber({ value }) {
  return (
    <div aria-hidden="true" className="flex h-[1em] overflow-hidden text-[5.5rem] xl:text-[6.5rem] leading-none font-semibold tracking-tighter tabular-nums text-signal">
      {String(value).split('').map((d, i, all) => (
        <span key={all.length - i} className="flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none" style={{ transform: `translateY(-${d}em)` }}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <span key={n} className="h-[1em]">{n}</span>)}
        </span>
      ))}
    </div>
  );
}

const Logo = ({ name, logo }) => {
  const [failed, setFailed] = useState(false);
  if (!logo || failed) return null;
  return <img src={asset(logo)} alt="" loading="lazy" onError={() => setFailed(true)} className="h-9 w-9 rounded-lg bg-white object-contain p-1 shrink-0" />;
};

export function Experience({ title, more, items }) {
  const [active, list] = useActive(items.length);
  return (
    <section id="experience" className="py-20 md:py-28 scroll-mt-4">
      <Heading>{title}</Heading>
      <div className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="hidden lg:block">
          <div className="sticky top-[max(5.5rem,calc(50vh-21rem))]">
            <ShapeStage names={items.map((j) => j.shape)} active={active} />
            <div className="mt-6"><RollingNumber value={items[active].year} /></div>
            <p className="mt-3 text-xl text-text">{items[active].company}</p>
            <p className="text-muted">{items[active].period}</p>
          </div>
        </div>
        <ol ref={list} className="border-t border-line">
          {items.map((job, i) => (
            <li key={job.company} data-rank={i} className={`border-b border-line py-8 md:py-12 transition-opacity duration-500 motion-reduce:transition-none ${i === active ? '' : 'lg:opacity-45 lg:hover:opacity-100 lg:focus-within:opacity-100'}`}>
              <ShapeReveal name={job.shape} />
              <div className="flex items-start gap-4">
                <Logo name={job.company} logo={job.logo} />
                <div>
                  <h3 className="text-xl md:text-2xl font-medium text-text leading-snug">{job.role}</h3>
                  <p className="mt-1 text-base text-muted">{job.link ? <a href={job.link} target="_blank" rel="noopener noreferrer" className={`text-signal ${link}`}>{job.company}</a> : <span className="text-signal">{job.company}</span>}, {job.location}</p>
                  <p className="text-base text-muted lg:hidden">{job.period}</p>
                </div>
              </div>
              <ul className="mt-5 space-y-2 text-base leading-relaxed text-text/85 max-w-prose list-disc pl-5 marker:text-signal">
                {job.bullets.slice(0, 3).map((b) => <li key={b}>{b}</li>)}
              </ul>
              {job.bullets.length > 3 && (
                <details className="mt-3 max-w-prose">
                  <summary className="cursor-pointer w-fit text-base text-signal hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal">{more(job.bullets.length - 3)}</summary>
                  <ul className="mt-3 space-y-2 text-base leading-relaxed text-text/85 list-disc pl-5 marker:text-signal">{job.bullets.slice(3).map((b) => <li key={b}>{b}</li>)}</ul>
                </details>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ---------- Projets (Firestore) ----------

// Si le stockage des images ne répond pas, la fiche affiche seulement le texte
function Project({ p, openLightbox }) {
  const [media, setMedia] = useState(p.mainImageUrl ? 'loading' : 'ok');
  const gallery = [p.mainImageUrl, ...(p.galleryUrls || [])].filter(Boolean);
  return (
    <li className="border-t border-line pt-6 break-inside-avoid">
      {p.mainImageUrl && media !== 'ko' && (
        <button type="button" onClick={() => openLightbox(gallery, 0)} className={`${media === 'ok' ? 'block' : 'hidden'} w-full mb-5 overflow-hidden rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal`}>
          <img src={p.mainImageUrl} alt={p.name} onLoad={() => setMedia('ok')} onError={() => setMedia('ko')} className="w-full aspect-video object-cover" />
        </button>
      )}
      <h3 className="text-xl md:text-2xl font-medium leading-snug text-text">{p.name}</h3>
      <p className="mt-3 text-base leading-relaxed text-text/85">{p.description}</p>
      {p.impact?.length > 0 && <p className="mt-3 text-base text-signal">{p.impact.join(', ')}</p>}
      {p.stack?.length > 0 && <p className="mt-2 text-sm text-muted">{p.stack.join(', ')}</p>}
      {media === 'ok' && p.pdfs?.length > 0 && (
        <ul className="mt-4 space-y-1">
          {p.pdfs.map((pdf) => <li key={pdf.url}><a href={pdf.url} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2 text-sm text-text ${link}`}><FileText size={16} aria-hidden="true" />{pdf.name}</a></li>)}
        </ul>
      )}
      {media === 'ok' && p.galleryUrls?.length > 0 && <button type="button" onClick={() => openLightbox(gallery, 0)} className={`mt-3 text-sm text-muted ${link}`}>{gallery.length} images</button>}
    </li>
  );
}

export function Projects({ title, loading, waiting, items, openLightbox }) {
  return (
    <section id="projects" className="py-20 md:py-28 scroll-mt-4">
      <Heading>{title}</Heading>
      {loading ? <p className="text-muted">{waiting}</p> : <ul className="grid md:grid-cols-2 gap-x-12 gap-y-12">{items.map((p) => <Project key={p.id} p={p} openLightbox={openLightbox} />)}</ul>}
    </section>
  );
}

// ---------- Formation, puis certifications par domaine ----------

export function Education({ title, schools }) {
  return (
    <section id="education" className="py-20 md:py-28 scroll-mt-4">
      <Heading>{title}</Heading>
      <ul className="border-t border-line">
        {schools.map((s) => (
          <li key={s.school} className="border-b border-line py-6 flex items-start gap-4">
            <Logo name={s.school} logo={s.logo} />
            <div className="flex-1 md:flex md:items-baseline md:justify-between md:gap-8">
              <div><h3 className="text-xl md:text-2xl font-medium text-text">{s.school}</h3><p className="text-base text-muted">{s.degree}</p></div>
              <p className="text-base text-muted whitespace-nowrap">{s.period}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Certificate({ item: [name, org, year, until], valid }) {
  return (
    <li className="flex items-baseline justify-between gap-6 border-b border-line/60 py-3 last:border-0">
      <span><span className="block text-base md:text-lg leading-snug text-text">{name}</span><span className="block text-base text-muted">{[org, until && valid(until)].filter(Boolean).join(', ')}</span></span>
      {year && <span className="text-base text-muted tabular-nums">{year}</span>}
    </li>
  );
}

export function Certifications({ title, more, less, valid, lang, groups }) {
  const [active, list] = useActive(groups.length);
  return (
    <section id="certifications" className="py-20 md:py-28 scroll-mt-4">
      <Heading>{title(groups.reduce((n, g) => n + g.items.length, 0))}</Heading>
      <div className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="hidden lg:block">
          <div className="sticky top-[max(5.5rem,calc(50vh-20rem))]">
            <ShapeStage names={groups.map((g) => g.shape)} active={active} />
            <div className="mt-6"><RollingNumber value={groups[active].items.length} /></div>
            <p className="mt-3 text-xl text-text">{groups[active][lang]}</p>
          </div>
        </div>
        <ol ref={list} className="border-t border-line">
          {groups.map((g, i) => (
            <li key={g.shape} data-rank={i} className={`border-b border-line py-8 md:py-12 transition-opacity duration-500 motion-reduce:transition-none ${i === active ? '' : 'lg:opacity-45 lg:hover:opacity-100 lg:focus-within:opacity-100'}`}>
              <ShapeReveal name={g.shape} />
              <h3 className="mb-3 text-2xl md:text-3xl font-semibold tracking-tight text-text">{g[lang]}</h3>
              <ul>{g.items.slice(0, 5).map((c) => <Certificate key={c[0]} item={c} valid={valid} />)}</ul>
              {g.items.length > 5 && (
                <details className="group mt-3">
                  <summary className={`cursor-pointer list-none [&::-webkit-details-marker]:hidden w-fit py-2.5 text-base text-signal ${link}`}><span className="group-open:hidden">{more(g.items.length - 5)}</span><span className="hidden group-open:inline">{less}</span></summary>
                  <ul>{g.items.slice(5).map((c) => <Certificate key={c[0]} item={c} valid={valid} />)}</ul>
                </details>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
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
    <>
      <section id="contact" className="py-20 md:py-28 scroll-mt-4">
        <Heading>{title}</Heading>
        <p className="text-lg md:text-xl leading-relaxed text-text/85 max-w-prose">{text}</p>
        <a href={`mailto:${profile.email}`} className="mt-8 inline-block break-all text-[clamp(1.35rem,4.2vw,3.5rem)] font-medium tracking-tight text-signal underline decoration-2 underline-offset-[0.2em] decoration-signal/40 hover:decoration-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal">{profile.email}</a>
        <ul className="mt-14 border-t border-line">
          {rows.map(([name, value, url]) => (
            <li key={name} className="border-b border-line">
              <a href={url} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-4 py-5 text-lg text-text hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal">
                <span className="font-medium w-28 shrink-0">{name}</span><span className="flex-1 text-muted group-hover:text-signal">{value}</span><ArrowUpRight size={20} aria-hidden="true" className="shrink-0" />
              </a>
            </li>
          ))}
        </ul>
      </section>
      <footer className="pt-10 pb-28">
        <FooterName name={profile.name} />
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
          <span>{profile.location}, {new Date().getFullYear()}</span>
          <PrivacyLink lang={lang} />
          <button type="button" onClick={onAdmin} className={`${link} print:hidden`}>Admin</button>
        </div>
      </footer>
    </>
  );
}
