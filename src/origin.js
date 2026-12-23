/* Le site ne fonctionne qu'à son adresse. Une copie posée ailleurs renvoie ici. Traductions et archives restent possibles. */
export const HOME = `https://${['taha-mesbahi', 'github', 'io'].join('.')}/taha-portfolio/`;
const OWN = new URL(HOME).hostname, KEEP = /(^|\.)(translate\.goog|googleusercontent\.com|archive\.org|bing\.com|microsofttranslator\.com)$/;

export const official = () => { const h = window.location.hostname; return h === OWN || h === 'localhost' || h === '127.0.0.1' || !h; };
export function stay() { if (official() || KEEP.test(window.location.hostname)) return true; window.location.replace(HOME); return false; }
