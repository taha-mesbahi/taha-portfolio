import React, { useEffect, useRef, useState } from 'react';
import { getConsent, saveConsent, startVisit } from './visitReport';

const MAIL = 'tahamesbahi123@gmail.com';
const TEXT = {
  fr: {
    title: 'Statistiques de visite',
    body: 'Ce site mesure ses visites (IP, ville, pages vues).',
    accept: 'Accepter', refuse: 'Refuser', more: 'Détails', close: 'Fermer', link: 'Confidentialité',
    state: { yes: 'Votre choix : accepté.', no: 'Votre choix : refusé.', none: "Rien n'est envoyé sans votre accord." },
    details: [
      `Taha Mesbahi (${MAIL}) reçoit par e-mail : IP, ville approximative, réseau, appareil, langue, provenance, sections lues, liens ouverts, durée et nombre de visites. But : savoir qui consulte ce site.`,
      "Services utilisés, parfois hors de l'UE : ipapi.co ou GeoJS pour la ville, EmailJS pour l'envoi. Conservation : 6 mois.",
      "Vous pouvez changer d'avis ici, demander vos données ou leur suppression par e-mail, ou saisir la CNIL.",
      'Quel que soit votre choix, Spline, Unsplash et Firebase affichent des éléments de la page et voient votre IP.',
    ],
  },
  en: {
    title: 'Visit statistics',
    body: 'This site measures its visits (IP, city, pages viewed).',
    accept: 'Accept', refuse: 'Decline', more: 'Details', close: 'Close', link: 'Privacy',
    state: { yes: 'Your choice: accepted.', no: 'Your choice: declined.', none: 'Nothing is sent without your consent.' },
    details: [
      `Taha Mesbahi (${MAIL}) receives by email: IP, approximate city, network, device, language, referrer, sections read, links opened, duration and number of visits. Purpose: to know who views this site.`,
      'Services used, sometimes outside the EU: ipapi.co or GeoJS for the city, EmailJS for delivery. Kept for 6 months.',
      'You can change your mind here, ask for your data or its deletion by email, or contact the CNIL, the French data protection authority.',
      'Whatever you choose, Spline, Unsplash and Firebase display parts of the page and see your IP.',
    ],
  },
};

const choiceButton = 'min-h-[36px] min-w-[80px] px-3 rounded-full border border-white/20 bg-white/10 text-white text-xs hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#81D8D0] transition-colors';

/** Bandeau et panneau d'information. `ready` devient vrai après l'écran de chargement. */
export default function Consent({ lang, ready }) {
  const t = TEXT[lang];
  const [choice, setChoice] = useState(getConsent);
  const dialog = useRef(null);

  useEffect(() => (choice === 'yes' ? startVisit() : undefined), [choice]);
  useEffect(() => {
    const open = () => dialog.current?.showModal();
    window.addEventListener('open-privacy', open);
    return () => window.removeEventListener('open-privacy', open);
  }, []);

  const choose = (value) => { saveConsent(value); setChoice(value); dialog.current?.close(); };
  const buttons = (
    <div className="flex gap-2 shrink-0">
      <button type="button" className={choiceButton} onClick={() => choose('no')}>{t.refuse}</button>
      <button type="button" className={choiceButton} onClick={() => choose('yes')}>{t.accept}</button>
    </div>
  );

  return (
    <>
      {ready && !choice && (
        <section aria-label={t.title} className="fixed z-[70] bottom-3 md:bottom-6 left-1/2 -translate-x-1/2 w-max max-w-[calc(100vw-2rem)] flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-2xl md:rounded-full border border-white/10 bg-[#121212] pl-4 pr-3 md:pr-1.5 py-2 md:py-1.5 text-xs text-zinc-300 shadow-xl print:hidden">
          <p>{t.body}{' '}<button type="button" className="underline underline-offset-2 hover:text-white" onClick={() => dialog.current?.showModal()}>{t.more}</button></p>
          {buttons}
        </section>
      )}
      <dialog ref={dialog} aria-label={t.title} className="m-auto w-[min(92vw,440px)] rounded-2xl border border-white/10 bg-[#121212] text-zinc-300 p-5 text-xs leading-relaxed backdrop:bg-black/60">
        <h2 className="text-white text-sm font-medium">{t.title}</h2>
        <p className="mb-3">{t.state[choice || 'none']}</p>
        {t.details.map((line) => <p key={line} className="mb-2">{line}</p>)}
        <div className="mt-4 flex items-center justify-between gap-3">
          <button type="button" className="underline underline-offset-2 hover:text-white" onClick={() => dialog.current?.close()}>{t.close}</button>
          {buttons}
        </div>
      </dialog>
    </>
  );
}

export const PrivacyLink = ({ lang }) => (
  <button type="button" className="text-sm text-muted underline underline-offset-2 hover:text-white print:hidden" onClick={() => window.dispatchEvent(new Event('open-privacy'))}>
    {TEXT[lang].link}
  </button>
);
