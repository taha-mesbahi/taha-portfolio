import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import App from './App.jsx';
import { SITES } from './Sites.jsx';
import { CERTIFICATIONS } from './certifications';
import { getEducation, getExperiences, getOpenSource, getProfile, skills, translateSkills, TRANSLATIONS } from './content';
import { inLang } from './projects';
import { jsonLd, META, ORIGIN, tags, urlFor } from './seo';

/* Rendu des pages complètes au moment de la publication. Lu par scripts/prerender.mjs. */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export { urlFor };
export const HOME = ORIGIN + import.meta.env.BASE_URL;

export const page = (lang, projects) => renderToStaticMarkup(<App initialLang={lang} initialProjects={projects} />);

export const head = (lang, updated) => [
  `<title>${esc(META[lang].title)}</title>`,
  ...tags(lang).map(([el, key, value, attrs]) => `<${el} ${key}="${esc(value)}" ${Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ')}>`),
  `<link rel="alternate" type="text/markdown" title="Taha Mesbahi, full text" href="${HOME}llms-full.txt">`,
  `<script type="application/ld+json" data-updated="${updated}">${JSON.stringify(jsonLd(lang, updated)).replace(/</g, '\\u003c')}</script>`,
].join('\n    ');

/** Résumé en Markdown pour les assistants IA. */
export function llms() {
  const me = getProfile('en');
  return `# Taha Mesbahi

> ${me.title} at IDEA Informatique, based in Montpellier, France. Leads NF525 compliance for a 35-year-old business application, builds the Hélios Caisse point of sale, and publishes open source tools in Rust and Node.js. Engineering graduate of INSA Rouen Normandie. Speaks French, English and Arabic.

## Pages
- [Portfolio in English](${urlFor('en')})
- [Portfolio in French](${urlFor('fr')})
- [Resume, one page (PDF)](${HOME}cv/Taha-Mesbahi-Resume.pdf)
- [Everything on the site as text](${HOME}llms-full.txt)

## Open source
${getOpenSource('en').map((p) => `- [${p.name}](${p.url}): ${p.description}`).join('\n')}

## Use
Search engines and AI assistants may read, index, summarize and quote this content, with a link to ${HOME}. The code, design, photos and images are © Taha Mesbahi, all rights reserved.

## Contact
- Email: ${me.email}
- LinkedIn: ${me.linkedin}
- GitHub: ${me.github}
`;
}

export function llmsFull(projects) {
  const me = getProfile('en'), t = TRANSLATIONS.en, list = (a) => a.map((x) => `- ${x}`).join('\n');
  return `# Taha Mesbahi

> ${me.title}. ${t.availability}. ${me.location}.

${me.subtitle}

Source: ${urlFor('en')} (French version: ${urlFor('fr')})

## Experience

${getExperiences('en').map((j) => `### ${j.role}, ${j.company}\n${j.period}, ${j.location}\n\n${list(j.bullets)}`).join('\n\n')}

## Open source

${getOpenSource('en').map((p) => `### ${p.name}\n${p.description}\nCode: ${p.url}\nBuilt with: ${p.stack.join(', ')}`).join('\n\n')}

## Restaurant websites

${list(SITES.map((s) => `${s.name}, ${s.city}: ${s.url} (${s.en[0]})`))}

## Projects

${projects.map((p) => inLang(p, 'en')).map((p) => `### ${p.name}\n${p.description.replace(/\s+/g, ' ')}\nResults: ${p.impact.join('; ')}\nBuilt with: ${p.stack.join(', ')}`).join('\n\n')}

## Skills

${list(Object.entries(translateSkills(skills)).map(([g, items]) => `${g}: ${items.join(', ')}`))}

## Education

${list(getEducation('en').map((s) => `${s.school}, ${s.degree}, ${s.period}`))}

## Certifications and courses

${CERTIFICATIONS.map((g) => `### ${g.en}\n${list(g.items.map(([n, org, year]) => [n, org, year].filter(Boolean).join(', ')))}`).join('\n\n')}

## Contact

- Email: ${me.email}
- LinkedIn: ${me.linkedin}
- GitHub: ${me.github}
`;
}
