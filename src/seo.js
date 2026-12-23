import { pathFor } from './lang';
import { getOpenSource, getProfile } from './content';
import { CERTIFICATIONS } from './certifications';

/* Titres, descriptions et données structurées. Une seule source pour les pages générées et pour le changement de langue. */
export const ORIGIN = 'https://taha-mesbahi.github.io';
const BASE = import.meta.env.BASE_URL, HOME = ORIGIN + BASE;
export const urlFor = (lang) => ORIGIN + pathFor(lang);

export const META = {
  en: {
    title: 'Taha Mesbahi | Lead Software Engineer: POS, AI, Security',
    description: 'Lead Software Engineer in Montpellier, France. NF525 point-of-sale software, 40+ restaurants equipped, open source AI in Rust, and cybersecurity.',
    locale: 'en_US',
  },
  fr: {
    title: 'Taha Mesbahi | Lead Software Engineer à Montpellier',
    description: 'Ingénieur logiciel à Montpellier : logiciels d’encaissement NF525, plus de 40 fast-foods équipés, IA open source en Rust et cybersécurité.',
    locale: 'fr_FR',
  },
};

const RESTAURANTS = [['Planet Food, Elbeuf', 'https://planetfood-elbeuf.fr/'], ['CHB, Elbeuf', 'https://chb-elbeuf.com/'], ['Le Best, Caudebec-lès-Elbeuf', 'https://lebest-caudebec.fr/']];
const TOPICS = ['Point of sale software', 'NF525', 'Fiscal compliance', 'Software engineering', 'Full-stack development', 'React Native', 'TypeScript', 'Node.js', 'Rust', 'Kotlin', 'Oracle Database', 'Google Cloud', 'Observability', 'Search engines', 'Quickwit', 'Elasticsearch', 'SIEM', 'Cybersecurity', 'OWASP ASVS', 'Large language models', 'Retrieval-augmented generation'];

export function jsonLd(lang, updated) {
  const profile = getProfile(lang), me = { '@id': `${HOME}#person` }, page = urlFor(lang);
  const person = {
    '@type': 'Person', ...me, name: 'Taha Mesbahi', givenName: 'Taha', familyName: 'Mesbahi', url: HOME, image: `${HOME}me/taha-mesbahi.jpg`, email: `mailto:${profile.email}`,
    jobTitle: profile.title, description: META[lang].description, worksFor: { '@type': 'Organization', name: 'IDEA Informatique', url: 'https://www.idea-informatique.fr/' },
    address: { '@type': 'PostalAddress', addressLocality: 'Montpellier', addressCountry: 'FR' },
    alumniOf: [{ '@type': 'CollegeOrUniversity', name: 'INSA Rouen Normandie', url: 'https://www.insa-rouen.fr' }, { '@type': 'CollegeOrUniversity', name: 'INSA Euro-Méditerranée' }],
    knowsLanguage: ['fr', 'en', 'ar'], knowsAbout: TOPICS, sameAs: [profile.linkedin, profile.github],
    hasCredential: CERTIFICATIONS.slice(0, 2).flatMap((g) => g.items.slice(0, 5)).map(([name, org]) => ({ '@type': 'EducationalOccupationalCredential', name, credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: org } })),
  };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${HOME}#website`, url: HOME, name: 'Taha Mesbahi', inLanguage: ['en', 'fr'], publisher: me, copyrightHolder: me, copyrightYear: 2026, copyrightNotice: '© Taha Mesbahi. All rights reserved.', license: 'https://github.com/taha-mesbahi/taha-portfolio/blob/main/LICENSE' },
      { '@type': 'ProfilePage', '@id': `${page}#page`, url: page, name: META[lang].title, description: META[lang].description, inLanguage: lang, isPartOf: { '@id': `${HOME}#website` }, primaryImageOfPage: `${HOME}og.jpg`, mainEntity: me, ...(updated && { dateModified: updated }) },
      person,
      ...getOpenSource(lang).map((p) => ({ '@type': 'SoftwareSourceCode', name: p.name, description: p.description, codeRepository: p.url, url: p.url, programmingLanguage: p.stack[0], author: me })),
      ...RESTAURANTS.map(([name, url]) => ({ '@type': 'WebSite', name, url, creator: me })),
    ],
  };
}

/** Chaque balise : [élément, attribut qui l'identifie, valeur de cet attribut, attributs]. */
export function tags(lang) {
  const m = META[lang], page = urlFor(lang), alt = (l, href) => ['link', 'hreflang', l, { rel: 'alternate', href }], og = (property, content) => ['meta', 'property', property, { content }], name = (n, content) => ['meta', 'name', n, { content }];
  return [
    name('description', m.description), name('robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'),
    ['link', 'rel', 'canonical', { href: page }], alt('en', urlFor('en')), alt('fr', urlFor('fr')), alt('x-default', urlFor('en')),
    og('og:type', 'profile'), og('profile:first_name', 'Taha'), og('profile:last_name', 'Mesbahi'), og('og:site_name', 'Taha Mesbahi'), og('og:title', m.title), og('og:description', m.description), og('og:url', page),
    og('og:locale', m.locale), og('og:locale:alternate', META[lang === 'fr' ? 'en' : 'fr'].locale), og('og:image', `${HOME}og.jpg`), og('og:image:width', '1200'), og('og:image:height', '630'), og('og:image:alt', 'Taha Mesbahi, Lead Software Engineer'),
    name('twitter:card', 'summary_large_image'), name('twitter:title', m.title), name('twitter:description', m.description), name('twitter:image', `${HOME}og.jpg`),
  ];
}

/** Met l'en-tête de la page à jour quand la langue change. */
export function applySeo(lang) {
  document.title = META[lang].title; document.documentElement.lang = lang;
  for (const [el, key, value, attrs] of tags(lang)) {
    let node = document.head.querySelector(`${el}[${key}="${value}"]`);
    if (!node) { node = document.createElement(el); node.setAttribute(key, value); document.head.append(node); }
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  }
  let ld = document.head.querySelector('script[type="application/ld+json"]');
  if (!ld) { ld = document.createElement('script'); ld.type = 'application/ld+json'; document.head.append(ld); }
  ld.textContent = JSON.stringify(jsonLd(lang, ld.dataset.updated));
}
