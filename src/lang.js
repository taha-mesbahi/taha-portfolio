/* Une adresse par langue : l'anglais à la racine, le français dans /fr/. */
const BASE = import.meta.env.BASE_URL, KEY = 'tm_lang';

export const pathFor = (lang) => (lang === 'fr' ? `${BASE}fr/` : BASE);
export const langOfPath = (path) => (path.startsWith(`${BASE}fr/`) ? 'fr' : 'en');
export const rememberLang = (lang) => { try { localStorage.setItem(KEY, lang); } catch { /* navigation privée */ } };

/** L'adresse décide. À la racine, un navigateur en français passe à la page française, sans rechargement, sauf choix contraire. */
export function firstLang() {
  if (langOfPath(window.location.pathname) === 'fr') return 'fr';
  let chosen = null; try { chosen = localStorage.getItem(KEY); } catch { /* navigation privée */ }
  if ((chosen || navigator.language || '').toLowerCase().startsWith('fr')) { window.history.replaceState(window.history.state, '', pathFor('fr') + window.location.search + window.location.hash); return 'fr'; }
  return 'en';
}
