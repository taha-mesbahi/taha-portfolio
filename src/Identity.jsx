import React, { useState } from 'react';
import Badge, { Turn } from './Badge';
import { StackLogo } from './stack';

/* Le badge de l'accueil : une photo et la stack au recto, l'autre photo au verso. */
const TEXT = {
  fr: { front: 'Taha Mesbahi à son ordinateur', back: 'Taha Mesbahi en veste verte, souriant', hello: 'Enchanté !', who: 'Le petit Franco-Marocain ambitieux.', story: 'Petite anecdote : le logiciel que je mets aux normes a 35 ans. Il est plus vieux que moi.' },
  en: { front: 'Taha Mesbahi at his laptop', back: 'Taha Mesbahi in a green jacket, smiling', hello: 'Nice to meet you!', who: 'Small French-Moroccan, big ambitions.', story: 'Fun fact: the software I am bringing up to standard is 35 years old. It is older than me.' },
};
const TOOLS = ['TypeScript', 'React', 'Swift', 'Rust', 'Python', 'Docker', 'Grafana'];
const asset = (p) => `${import.meta.env.BASE_URL}${p}`;
const tile = 'grid h-[34px] place-items-center rounded-[10px]';

export default function Identity({ lang, drop, className }) {
  const [half, setHalf] = useState(0), t = TEXT[lang], turn = () => setHalf((n) => n + 1);
  return (
    <Badge id="me" half={half} onTurn={turn} drop={drop} className={className}
      front={(
        <>
          <div className="relative h-[252px] overflow-hidden bg-[linear-gradient(155deg,#a9cdff,#cfc4ff_58%,#ffcfe0)] dark:bg-[linear-gradient(155deg,#0f3d8c,#43309a_58%,#7a2c63)]">
            <img src={asset('me/bureau.webp')} alt={t.front} width={540} height={629} fetchpriority="high" draggable={false} className="absolute left-1/2 top-[38px] w-[236px] max-w-none -translate-x-1/2" />
          </div>
          <div className="px-5 pt-3.5">
            <p className="text-[29px] font-semibold leading-none tracking-[-0.035em] text-text">Taha Mesbahi</p>
            <p className="mt-1.5 text-[14.5px] leading-tight text-muted">Lead Software Engineer</p>
            <div className="mt-3 flex flex-wrap gap-[6px]">
              <span className={`${tile} w-[94px] bg-white px-2 shadow-[inset_0_0_0_1px_rgb(0_0_0/.08)]`}><img src={asset('logos/idea-informatique.webp')} alt="IDEA Informatique" width={560} height={227} draggable={false} className="h-[29px] w-auto" /></span>
              <span className={`${tile} w-[80px] bg-white px-2.5 shadow-[inset_0_0_0_1px_rgb(0_0_0/.08)]`}><StackLogo name="Oracle 19c" keep title className="w-full" /></span>
              {TOOLS.map((n) => <span key={n} className={`${tile} w-[34px] bg-text/[0.06]`}><StackLogo name={n} title className="h-[19px] w-[19px]" /></span>)}
              <Turn lang={lang} onTurn={turn} className="ml-auto !h-[34px] !w-[34px] bg-text/[0.06] text-text" />
            </div>
          </div>
        </>
      )}
      back={(
        <div className="relative h-full bg-[linear-gradient(170deg,#ffe0c4,#ffb9b0_52%,#b9a7ff)] dark:bg-[linear-gradient(170deg,#6b3a1e,#6a2747_52%,#2f2a72)]">
          {/* Le verso n'est chargé qu'une fois la carte visible */}
          {drop && !import.meta.env.SSR && <img src={asset('me/soiree.webp')} alt={t.back} width={660} height={802} draggable={false} className="absolute bottom-0 left-1/2 w-[318px] max-w-none -translate-x-[47%]" />}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/60 to-transparent px-5 pb-5 pt-24 text-white">
            <p className="text-[29px] font-semibold leading-none tracking-[-0.035em]">{t.hello}</p>
            <p className="mt-2 text-[15px] font-medium leading-snug">{t.who}</p>
            <p className="mt-1 pr-11 text-[13.5px] leading-snug text-white/85">{t.story}</p>
          </div>
          <Turn lang={lang} onTurn={turn} className="absolute bottom-4 right-4 bg-white/20 text-white" />
        </div>
      )} />
  );
}
