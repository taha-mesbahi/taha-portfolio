import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Linkedin, Mail } from 'lucide-react';
import Badge, { Turn } from './Badge';
import { whenNear } from './dots';
import { StackLogo } from './stack';
import { useStill } from './ui';

/*
  Fin de page : le badge de l'accueil revient avec un QR code. Survoler ou atteindre un lien au clavier retourne la carte sur ce moyen de contact.
*/
const TEXT = {
  fr: {
    say: ['Une question technique, un retour sur un projet open source ou l’envie d’échanger\u00a0? Écrivez-moi par', 'sur', 'ou sur', 'Le code est sur'],
    names: { mail: 'e-mail', whatsapp: 'WhatsApp', linkedin: 'LinkedIn', github: 'GitHub' }, title: { mail: 'E-mail' },
    scan: 'Scannez avec votre téléphone', copy: 'Copier l’adresse', copied: 'Adresse copiée',
  },
  en: {
    say: ['A technical question, feedback on an open source project, or just want to talk? Reach me by', 'on', 'or on', 'The code lives on'],
    names: { mail: 'email', whatsapp: 'WhatsApp', linkedin: 'LinkedIn', github: 'GitHub' }, title: { mail: 'Email' },
    scan: 'Scan with your phone', copy: 'Copy the address', copied: 'Address copied',
  },
};
const channels = (profile) => [
  { id: 'mail', value: profile.email, url: `mailto:${profile.email}`, pill: 'bg-[#0066cc]', card: 'from-[#2380f5] to-[#0a4fc4]' },
  { id: 'whatsapp', logo: 'WhatsApp', value: profile.phone, url: `https://wa.me/${profile.whatsapp}`, pill: 'bg-[#0b7a4b]', card: 'from-[#169650] to-[#075c3c]' },
  { id: 'linkedin', value: 'tahamesbahi', url: profile.linkedin, pill: 'bg-[#0a66c2]', card: 'from-[#2580d0] to-[#074a92]' },
  { id: 'github', logo: 'GitHub', value: 'taha-mesbahi', url: profile.github, pill: 'bg-[#6b3fd4]', card: 'from-[#8a63f0] to-[#2b2350]' },
];
const Icon = ({ c, className }) => (c.id === 'linkedin' ? <Linkedin aria-hidden="true" className={className} fill="currentColor" strokeWidth={0.6} /> : c.logo ? <StackLogo name={c.logo} keep className={`brightness-0 invert ${className}`} /> : <Mail aria-hidden="true" className={className} strokeWidth={2.2} />);

/** Tracé du QR code, un carré par case. */
function Qr({ value, make }) {
  if (!make) return null;
  const q = make(0, 'M'); q.addData(value); q.make(); const n = q.getModuleCount(); let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return <svg viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" className="h-full w-full" data-qr={value}><path d={d} fill="#1d1d1f" /></svg>;
}

function Face({ c, t, make, lang, onTurn }) {
  return (
    <div className={`flex h-full flex-col items-center bg-gradient-to-b ${c.card} px-6 pt-12 text-center text-white`}>
      <p className="flex items-center gap-2.5 text-[27px] font-semibold leading-none tracking-[-0.03em]"><Icon c={c} className="h-7 w-7" />{t.title[c.id] || t.names[c.id]}</p>
      <div className="mt-5 h-[212px] w-[212px] rounded-[22px] bg-white p-4 shadow-[0_14px_30px_-12px_rgb(0_0_0/.5)]"><Qr value={c.url} make={make} /></div>
      <p className="mt-5 text-[17px] font-semibold leading-tight tracking-[-0.02em]">{c.value}</p>
      <p className="mt-1 text-[13.5px] text-white/85">{t.scan}</p>
      <Turn lang={lang} onTurn={onTurn} className="absolute bottom-4 right-4 bg-white/20" />
    </div>
  );
}

function Pill({ c, name, order, onShow }) {
  const still = useStill();
  return (
    <motion.a href={c.url} {...(c.id === 'mail' ? {} : { target: '_blank', rel: 'noopener noreferrer' })} onPointerEnter={(e) => { if (e.pointerType === 'mouse') onShow(); }} onFocus={onShow}
      {...(still ? {} : { initial: { scale: 0, rotate: -14 }, whileInView: { scale: 1, rotate: 0 }, viewport: { once: true, margin: '0px 0px -18% 0px' }, transition: { type: 'spring', stiffness: 380, damping: 17, delay: order * 0.11 }, whileHover: { scale: 1.06, rotate: -2.5, transition: { type: 'spring', stiffness: 500, damping: 14 } }, whileTap: { scale: 0.95 } })}
      className={`focus-ring mx-0.5 inline-flex items-center gap-[0.4em] whitespace-nowrap rounded-full px-[0.6em] py-[0.1em] align-baseline text-white ${c.pill}`}>
      <Icon c={c} className="h-[0.8em] w-[0.8em]" />{name}
    </motion.a>
  );
}

function CopyMail({ mail, t }) {
  const [done, setDone] = useState(false), timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = () => navigator.clipboard?.writeText(mail).then(() => { setDone(true); clearTimeout(timer.current); timer.current = setTimeout(() => setDone(false), 2200); }).catch(() => {});
  return (
    <button type="button" onClick={copy} aria-label={done ? t.copied : t.copy} title={t.copy} className="focus-ring grid h-[56px] w-[56px] shrink-0 place-items-center rounded-full bg-text/[0.07] text-text hover:bg-text/[0.12]">{done ? <Check size={20} aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />}<span role="status" className="sr-only">{done ? t.copied : ''}</span></button>
  );
}

/** `heading` : le titre de la section, placé au-dessus de la phrase. */
export default function ContactBadge({ profile, lang, heading }) {
  const list = channels(profile), t = TEXT[lang], [mail, whatsapp, linkedin, github] = list;
  // Deux faces : on écrit le prochain contact sur la face cachée, puis on retourne la carte
  const [card, setCard] = useState({ half: 0, faces: [0, 1] }), [make, setMake] = useState(null), [near, setNear] = useState(false), box = useRef(null);
  const show = (i) => setCard((c) => { const side = Math.abs(c.half) % 2; if (c.faces[side] === i) return c; const faces = [...c.faces]; faces[1 - side] = i; return { half: c.half + 1, faces }; });
  const next = () => setCard((c) => { const side = Math.abs(c.half) % 2, faces = [...c.faces]; faces[1 - side] = (c.faces[side] + 1) % list.length; return { half: c.half + 1, faces }; });
  useEffect(() => whenNear(box.current, () => import('qrcode-generator').then((m) => setMake(() => m.default)).catch(() => {})), []);
  // La carte tombe quand la section occupe déjà une bonne partie de l'écran
  useEffect(() => { const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); seen.disconnect(); } }, { rootMargin: '0px 0px -45% 0px' }); seen.observe(box.current); return () => seen.disconnect(); }, []);
  const pill = (c, i) => <Pill key={c.id} c={c} name={t.names[c.id]} order={i} onShow={() => show(i)} />;
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-10">
      <div className="lg:self-center lg:py-16">
        {heading}
        <p className="-mt-4 md:-mt-8 text-[1.625rem] md:text-[2.125rem] font-medium leading-[1.72] tracking-[-0.02em] text-text">
          {t.say[0]} <span className="whitespace-nowrap">{pill(mail, 0)},</span> {t.say[1]} {pill(whatsapp, 1)} {t.say[2]} <span className="whitespace-nowrap">{pill(linkedin, 2)}.</span> {t.say[3]} <span className="whitespace-nowrap">{pill(github, 3)}.</span>
        </p>
        <div className="mt-10 flex items-center gap-3">
          <a href={mail.url} onFocus={() => show(0)} className="focus-ring inline-flex min-h-[56px] min-w-0 items-center rounded-full bg-text px-6 sm:px-8 text-[1.0625rem] sm:text-xl font-medium text-ink transition-transform duration-300 hover:scale-[1.03] motion-reduce:transition-none"><span className="truncate">{profile.email}</span></a>
          <CopyMail mail={profile.email} t={t} />
        </div>
      </div>
      <div ref={box} className="relative -mx-5 h-[560px] md:mx-0 lg:-my-40 lg:h-auto lg:min-h-[860px]">
        {/* Une fenêtre qui commence au bord de la section : le cordon descend de là */}
        <div className="absolute inset-0 overflow-hidden md:-inset-x-24">
          <Badge id="contact-badge" half={card.half} onTurn={next} drop={near} size={0.58} gap={0.17} className="absolute inset-0"
            front={<Face c={list[card.faces[0]]} t={t} make={make} lang={lang} onTurn={next} />} back={<Face c={list[card.faces[1]]} t={t} make={make} lang={lang} onTurn={next} />} />
        </div>
      </div>
    </div>
  );
}
