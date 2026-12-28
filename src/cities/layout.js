import { useEffect, useState } from 'react';

/*
  Quatre mises en page. Sur un ordinateur, une tablette ou un téléphone couché, le texte est à gauche et la ville à droite.
  Sur un téléphone debout, le texte est au-dessus. `low` et `snug` sont les versions serrées des petits écrans.
*/
export const beside = () => innerWidth >= 900 || (innerWidth >= 560 && innerWidth > innerHeight);
const pick = () => (beside() ? (innerHeight < 560 ? 'low' : 'side') : innerWidth < 385 || innerHeight < 720 ? 'snug' : 'tall');

export function useLayout() {
  const [layout, setLayout] = useState(pick);
  useEffect(() => { const on = () => setLayout(pick()); on(); addEventListener('resize', on); return () => removeEventListener('resize', on); }, []);
  return layout;
}

/** Tailles de chaque mise en page. `page` est la version sans mouvement. */
export const LOOK = {
  side: {
    box: 'top-[max(6rem,20svh)]', text: 'w-[38%] max-w-[34rem] text-left', name: 'justify-start gap-[.25em] text-[clamp(1.9rem,4.4vw,4rem)]', emblem: 'w-[1.06em]',
    region: 'mt-5 text-lg text-muted', fact: 'mt-4 text-[1.75rem] leading-tight tracking-[-0.018em]', see: 'mt-3 text-lg leading-relaxed text-muted', list: 'mt-6 gap-2 justify-start', chip: 'h-12 text-base', named: true, logo: ['w-24', 'w-[4.25rem]', 'w-11'],
    title: 'text-7xl', intro: 'mt-3 text-2xl', head: 'top-[max(5.5rem,12svh)]', end: 'text-6xl', proof: 'mt-7',
  },
  low: {
    box: 'top-[4.75rem]', text: 'w-[41%] text-left', name: 'justify-start gap-[.25em] text-[clamp(1.5rem,4.4vw,2.5rem)]', emblem: 'w-[1.06em]',
    region: 'mt-1.5 text-sm text-muted', fact: 'mt-1.5 text-lg leading-snug tracking-[-0.018em]', list: 'mt-3 gap-1.5 justify-start', chip: 'h-9 text-sm', logo: ['w-[4.25rem]', 'w-9', 'w-9'],
    title: 'text-[1.9rem]', intro: 'mt-1 text-base', head: 'top-[4.75rem]', end: 'text-[1.75rem]', proof: 'mt-3', tight: true,
  },
  tall: {
    box: 'top-[max(4.75rem,11svh)] md:top-[12svh]', text: 'mx-auto max-w-[32rem] text-center', name: 'justify-center gap-2.5 md:gap-4 text-[2.4rem] md:text-[4rem]', emblem: 'w-11 md:w-[4.25rem]',
    region: 'mt-2 md:mt-5 text-base md:text-lg text-text/75', fact: 'mt-1.5 md:mt-4 text-lg md:text-[1.75rem] leading-snug md:leading-tight tracking-[-0.018em]', list: 'mt-3 md:mt-6 gap-2 justify-center', chip: 'h-10 md:h-12 text-[0.9375rem] md:text-base', logo: ['w-[4.75rem] md:w-24', 'w-9 md:w-[4.25rem]', 'w-9 md:w-11'],
    title: 'text-[2.75rem] md:text-7xl', intro: 'mt-3 text-xl md:text-2xl', head: 'top-[max(5.25rem,12svh)]', end: 'text-[2.25rem] md:text-6xl', proof: 'mt-5 md:mt-7',
  },
  snug: {
    box: 'top-[4.75rem]', text: 'mx-auto max-w-[24rem] text-center', name: 'justify-center gap-2 text-[2rem]', emblem: 'w-9',
    region: 'mt-1 text-sm text-text/75', fact: 'mt-1 text-base leading-snug tracking-[-0.01em]', list: 'mt-2 gap-1.5 max-[359px]:gap-1 justify-center', chip: 'h-9 text-sm', logo: ['w-[4.25rem] max-[359px]:w-14', 'w-8 max-[359px]:w-7', 'w-8 max-[359px]:w-7'],
    title: 'text-[2.35rem]', intro: 'mt-2 text-lg', head: 'top-[5.25rem]', end: 'text-[2rem]', proof: 'mt-3', tight: true,
  },
  page: { text: '', name: 'gap-2.5 text-3xl', emblem: 'w-9', region: 'mt-3 text-base text-muted', fact: 'mt-1 text-xl leading-snug', see: 'mt-2 text-base leading-relaxed text-muted', list: 'mt-4 gap-2', chip: 'h-11 text-[0.9375rem]', named: true, logo: ['w-[4.75rem] md:w-24', 'w-9 md:w-[4.25rem]', 'w-9 md:w-11'] },
};
