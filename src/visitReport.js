import { official } from './origin';
// Rapport de visite envoyé à Taha par e-mail.
// Rien ici ne s'exécute avant un accord explicite : voir Consent.jsx.

const CONSENT_KEY = 'tm_consent';
const VISITS_KEY = 'tm_visits';
const PENDING_KEY = 'tm_pending_report';
const SIX_MONTHS = 182 * 24 * 3600 * 1000;
const WEEK = 7 * 24 * 3600 * 1000;
const MAX_REPORTS = 2; // EmailJS gratuit : 200 e-mails par mois

const EMAILJS = {
  url: 'https://api.emailjs.com/api/v1.0/email/send-form',
  service_id: 'service_sdo9mx9',
  template_id: 'template_n9jqfjl',
  user_id: 'SI63r7YmQK6CHMTre',
};

const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* stockage bloqué */ } };
const remove = (key) => { try { localStorage.removeItem(key); } catch { /* stockage bloqué */ } };

// ---------- Choix du visiteur ----------

/** 'yes', 'no' ou null si le visiteur n'a pas choisi, ou si son choix a plus de 6 mois. */
export function getConsent() {
  const c = read(CONSENT_KEY);
  return c && ['yes', 'no'].includes(c.choice) && Date.now() - c.at < SIX_MONTHS ? c.choice : null;
}

export function saveConsent(choice) {
  write(CONSENT_KEY, { choice, at: Date.now() });
  if (choice === 'no') { remove(VISITS_KEY); remove(PENDING_KEY); }
}

// ---------- Lecture du contexte ----------

const GEO_SERVICES = [
  ['https://ipapi.co/json/', (d) => ({ ip: d.ip, city: d.city, region: d.region, country: d.country_name, code: d.country_code, timezone: d.timezone, network: d.org })],
  ['https://get.geojs.io/v1/ip/geo.json', (d) => ({ ip: d.ip, city: d.city, region: d.region, country: d.country, code: d.country_code, timezone: d.timezone, network: d.organization_name })],
];

/** Interroge un service, puis l'autre si le premier échoue ou met plus de 4 secondes. */
export async function locate() {
  for (const [url, pick] of GEO_SERVICES) {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 4000);
    try {
      const res = await fetch(url, { signal: stop.signal });
      const geo = res.ok ? pick(await res.json()) : null;
      if (geo?.ip) return geo;
    } catch { /* service suivant */ } finally { clearTimeout(timer); }
  }
  return {};
}

export function readDevice(ua = navigator.userAgent, touch = navigator.maxTouchPoints || 0) {
  const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && touch > 1);
  const os = ipad ? 'iPadOS' : /iPhone|iPod/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows'
    : /CrOS/.test(ua) ? 'ChromeOS' : /Macintosh/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Système inconnu';
  const type = ipad || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'Tablette' : /Mobi|iPhone|iPod/.test(ua) ? 'Mobile' : 'Ordinateur';
  const found = [['Application LinkedIn', /LinkedInApp\/?([\d.]*)/], ['Edge', /Edg(?:A|iOS)?\/(\d+)/], ['Opera', /OPR\/(\d+)/], ['Samsung Internet', /SamsungBrowser\/(\d+)/],
    ['Firefox', /(?:Firefox|FxiOS)\/(\d+)/], ['Chrome', /(?:Chrome|CriOS)\/(\d+)/], ['Safari', /Version\/(\d+).*Safari/]].find(([, re]) => re.test(ua));
  return { os, type, browser: found ? `${found[0]} ${ua.match(found[1])[1] || ''}`.trim() : 'Navigateur inconnu' };
}

export function readSource(referrer = document.referrer, search = window.location.search) {
  const campaign = new URLSearchParams(search).get('utm_source');
  let host = '';
  try { host = new URL(referrer).hostname.replace(/^www\./, ''); } catch { /* accès direct */ }
  const known = [['LinkedIn', /linkedin|lnkd\.in/], ['GitHub', /github/], ['Google', /google\./], ['Bing', /bing\./], ['X', /(^|\.)(t\.co|x\.com|twitter\.com)$/], ['Reddit', /reddit/], ['Hacker News', /ycombinator/]].find(([, re]) => re.test(host));
  const from = known ? known[0] : host || 'Accès direct';
  return campaign ? `${from} (campagne ${campaign.slice(0, 40)})` : from;
}

/** Indice tiré du nom du réseau. C'est une estimation, jamais une certitude. */
export function readNetwork(name = '') {
  if (!name) return 'Inconnu';
  if (/amazon|aws|google.?cloud|microsoft|azure|ovh|digitalocean|hetzner|m247|datacamp|cloudflare|akamai|linode|vultr|leaseweb|contabo|oracle|scaleway|proton|mullvad|nord/i.test(name)) return 'Hébergeur ou VPN probable';
  if (/orange|free|bouygues|sfr|proximus|telenet|swisscom|telefon|telecom|télécom|vodafone|t-mobile|comcast|verizon|at&t|charter|cox|spectrum|virgin|british tele|sky |iliad|inwi|menara|maroc|mobile|cable|broadband|wireless|fiber|fibre|internet/i.test(name)) return 'Opérateur grand public probable';
  return "Réseau d'organisation possible";
}

const offsetOf = (timeZone) => new Intl.DateTimeFormat('en', { timeZone, timeZoneName: 'longOffset' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName').value;
function readTimezone(geoZone) {
  const own = Intl.DateTimeFormat().resolvedOptions().timeZone || 'inconnu';
  try { if (geoZone && offsetOf(own) !== offsetOf(geoZone)) return `${own} (différent de la ville détectée : VPN ou déplacement possible)`; } catch { /* fuseau illisible */ }
  return own;
}

function nameLink(a) {
  if (/\/cv\//.test(a.pathname)) return 'CV';
  if (a.protocol === 'mailto:') return 'E-mail';
  if (/(^|\.)wa\.me$/.test(a.hostname)) return 'WhatsApp';
  if (/linkedin\.com$/.test(a.hostname)) return 'LinkedIn';
  if (/github\.com$/.test(a.hostname)) return `GitHub ${a.pathname.split('/')[2] || ''}`.trim();
  return a.hostname && a.hostname !== window.location.hostname ? a.hostname.replace(/^www\./, '') : null;
}

export const formatDuration = (ms) => { const s = Math.round(ms / 1000); return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`; };

// ---------- Envoi ----------

async function post(params) {
  const form = new FormData();
  for (const [k, v] of Object.entries({ service_id: EMAILJS.service_id, template_id: EMAILJS.template_id, user_id: EMAILJS.user_id, ...params })) form.append(k, v ?? '');
  // keepalive : l'envoi se termine même si l'onglet se ferme
  if (!('keepalive' in Request.prototype)) return navigator.sendBeacon(EMAILJS.url, form);
  try { return (await fetch(EMAILJS.url, { method: 'POST', body: form, keepalive: true })).ok; } catch { return false; }
}

async function deliver(params) {
  if (!(await post(params)) && getConsent() === 'yes') write(PENDING_KEY, { params, at: Date.now() });
}

// ---------- Suivi de la visite ----------

const SECTIONS = { about: 'Profil', impact: 'Chiffres clés', 'open-source': 'Open source', sites: 'Sites de restaurants', skills: 'Compétences', experience: 'Parcours', projects: 'Projets', education: 'Formation', certifications: 'Certifications', contact: 'Contact' };

/** Démarre après l'accord. Renvoie une fonction qui arrête tout, sans rien envoyer. */
export function startVisit() {
  if (!official()) return; // une copie du site n'envoie rien
  if (navigator.webdriver) return () => {};

  const pending = read(PENDING_KEY);
  remove(PENDING_KEY);
  if (pending && Date.now() - pending.at < WEEK) deliver(pending.params);

  let visits = read(VISITS_KEY) || 0;
  let isNew = true;
  try { isNew = !sessionStorage.getItem('tm_counted'); sessionStorage.setItem('tm_counted', '1'); } catch { /* stockage bloqué */ }
  if (isNew) write(VISITS_KEY, ++visits);

  const seen = new Set(), clicks = new Set(), timers = {};
  let geo = {}, stopped = false, active = 0, since = document.hidden ? null : Date.now();
  let sent = 0, sentActive = 0, sentClicks = 0;
  locate().then((g) => { geo = g; });

  // Une section compte comme lue après 2 secondes à l'écran
  const observer = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    clearTimeout(timers[target.id]);
    if (isIntersecting) timers[target.id] = setTimeout(() => seen.add(SECTIONS[target.id]), 2000);
  }), { rootMargin: '-30% 0px -30% 0px' });
  Object.keys(SECTIONS).forEach((id) => { const el = document.getElementById(id); if (el) observer.observe(el); });

  const onClick = (e) => { const a = e.target.closest?.('a[href]'); const name = a && nameLink(a); if (name) clicks.add(name); };

  const report = () => {
    const { os, type, browser } = readDevice();
    const place = [geo.city, geo.region, geo.country].filter(Boolean).join(', ');
    const source = readSource();
    const duration = formatDuration(active);
    const sections = [...seen].join(', ') || 'Aucune plus de 2 s';
    const clicked = [...clicks].join(', ') || 'Aucun';
    const summary = `${duration} | ${seen.size} section(s) | clics : ${clicked}`;
    return {
      // Champs du modèle EmailJS actuel
      to_name: 'Taha',
      ip_address: geo.ip || 'Indisponible',
      location: place ? `${place} (approximatif)` : 'Indisponible',
      zip_code: '',
      flag_url: geo.code ? `https://flagcdn.com/w320/${geo.code.toLowerCase()}.png` : '',
      isp: geo.network ? `${geo.network} (${readNetwork(geo.network)})` : 'Indisponible',
      device_type: type,
      os,
      browser,
      screen_res: `${window.screen.width}x${window.screen.height}`,
      language: navigator.language,
      visit_time: new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' }),
      visitor_timezone: readTimezone(geo.timezone),
      referrer: `${source} | ${summary}`,
      maps_link: place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}` : '',
      // Champs du nouveau modèle
      source, duration, sections, clicks: clicked,
      network_type: readNetwork(geo.network),
      visit_number: String(visits),
      report_part: sent > 1 ? 'Suite de la même visite' : 'Première partie de la visite',
    };
  };

  const flush = () => {
    if (stopped || sent >= MAX_REPORTS) return;
    if (sent && clicks.size === sentClicks && active - sentActive < 60000) return;
    sent += 1; sentActive = active; sentClicks = clicks.size;
    deliver(report());
  };

  const onVisibility = () => {
    if (document.hidden) { if (since) { active += Date.now() - since; since = null; } flush(); }
    else if (!since) since = Date.now();
  };

  document.addEventListener('click', onClick, true);
  document.addEventListener('visibilitychange', onVisibility);

  return () => {
    stopped = true;
    observer.disconnect();
    Object.values(timers).forEach(clearTimeout);
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('visibilitychange', onVisibility);
  };
}
