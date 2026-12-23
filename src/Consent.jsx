import React, { useEffect, useRef, useState } from 'react';
import { getConsent, saveConsent, startVisit } from './visitReport';

const TEXT = {
  fr: {
    title: 'Rapport de visite',
    body: "Avec votre accord, je reçois un court rapport : adresse IP, ville approximative, réseau, sections lues et liens ouverts. Il m'aide à savoir qui s'intéresse à mon travail.",
    accept: 'Accepter', refuse: 'Refuser', more: 'En savoir plus', close: 'Fermer', link: 'Confidentialité',
    state: { yes: 'Vous avez accepté.', no: 'Vous avez refusé.', none: "Vous n'avez pas encore choisi : rien n'est envoyé." },
    rows: [
      ['Responsable', 'Taha Mesbahi, tahamesbahi123@gmail.com'],
      ['Données', "Adresse IP, ville et pays approximatifs, nom du réseau, appareil, navigateur, langue, fuseau horaire, taille d'écran, site de provenance, durée, sections lues, liens ouverts et nombre de visites depuis ce navigateur."],
      ['But', "Savoir qui s'intéresse à mon travail et d'où viennent les visites. Ce rapport repose sur votre accord."],
      ['Destinataires', "Moi seul, par e-mail. ipapi.co, ou GeoJS en secours, reçoit l'adresse IP pour estimer la ville. EmailJS transmet l'e-mail. Ces services peuvent traiter les données hors de l'Union européenne."],
      ['Durée', 'Les rapports sont supprimés après 6 mois. Votre choix est gardé 6 mois sur cet appareil.'],
      ['Vos droits', "Vous pouvez changer d'avis ici à tout moment, et m'écrire pour consulter ou effacer vos données. Vous pouvez aussi adresser une plainte à la CNIL (cnil.fr)."],
      ['Autres services', "Quel que soit votre choix, la page affiche des éléments de Spline, jsDelivr, Unicorn Studio, Unsplash et Google Firebase. Ces services reçoivent donc votre adresse IP."],
    ],
  },
  en: {
    title: 'Visit report',
    body: 'If you agree, I receive a short report: IP address, approximate city, network, sections read and links opened. It helps me see who is interested in my work.',
    accept: 'Accept', refuse: 'Decline', more: 'Learn more', close: 'Close', link: 'Privacy',
    state: { yes: 'You accepted.', no: 'You declined.', none: 'You have not chosen yet: nothing is sent.' },
    rows: [
      ['Controller', 'Taha Mesbahi, tahamesbahi123@gmail.com'],
      ['Data', 'IP address, approximate city and country, network name, device, browser, language, time zone, screen size, referring site, duration, sections read, links opened and number of visits from this browser.'],
      ['Purpose', 'To see who is interested in my work and where visits come from. This report relies on your consent.'],
      ['Recipients', 'Only me, by email. ipapi.co, or GeoJS as a fallback, receives the IP address to estimate the city. EmailJS delivers the email. These services may process data outside the European Union.'],
      ['Retention', 'Reports are deleted after 6 months. Your choice is kept for 6 months on this device.'],
      ['Your rights', 'You can change your mind here at any time, and write to me to see or erase your data. You can also file a complaint with the CNIL (cnil.fr), the French data protection authority.'],
      ['Other services', 'Whatever you choose, the page displays content from Spline, jsDelivr, Unicorn Studio, Unsplash and Google Firebase. These services therefore receive your IP address.'],
    ],
  },
};

const choiceButton = 'flex-1 min-h-[44px] px-4 rounded-full border border-white/25 bg-white/10 text-white text-sm font-medium hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#81D8D0] transition-colors';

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
    <div className="flex gap-3">
      <button type="button" className={choiceButton} onClick={() => choose('no')}>{t.refuse}</button>
      <button type="button" className={choiceButton} onClick={() => choose('yes')}>{t.accept}</button>
    </div>
  );

  return (
    <>
      {ready && !choice && (
        <section aria-label={t.title} className="fixed z-[70] bottom-4 left-4 right-4 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-[520px] rounded-2xl border border-white/15 bg-[#121212] p-5 shadow-2xl print:hidden">
          <h2 className="text-white font-medium mb-1">{t.title}</h2>
          <p className="text-sm text-zinc-300 leading-relaxed mb-4">
            {t.body}{' '}
            <button type="button" className="underline underline-offset-2 text-[#81D8D0]" onClick={() => dialog.current?.showModal()}>{t.more}</button>
          </p>
          {buttons}
        </section>
      )}
      <dialog ref={dialog} aria-label={t.title} className="m-auto w-[min(92vw,600px)] max-h-[85vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#121212] text-zinc-300 p-6 backdrop:bg-black/70">
        <h2 className="text-white text-xl font-medium mb-1">{t.title}</h2>
        <p className="text-sm mb-5">{t.state[choice || 'none']}</p>
        <dl className="space-y-3 mb-6">
          {t.rows.map(([name, value]) => (
            <div key={name}>
              <dt className="text-white text-sm font-medium">{name}</dt>
              <dd className="text-sm leading-relaxed">{value}</dd>
            </div>
          ))}
        </dl>
        {buttons}
        <button type="button" className="mt-4 w-full text-sm underline underline-offset-2" onClick={() => dialog.current?.close()}>{t.close}</button>
      </dialog>
    </>
  );
}

export const PrivacyLink = ({ lang }) => (
  <button type="button" className="mt-3 text-xs text-zinc-400 underline underline-offset-2 hover:text-white print:hidden" onClick={() => window.dispatchEvent(new Event('open-privacy'))}>
    {TEXT[lang].link}
  </button>
);
