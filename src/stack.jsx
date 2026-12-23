import React from 'react';

/* Logos des outils cités sur le site. Fichiers : public/logos/stack (Devicon, licence MIT, et Simple Icons, CC0). Chaque marque appartient à son propriétaire. */
const LOGOS = { "Rust": 'rust', "TypeScript": 'typescript', "JavaScript": 'javascript', "Python": 'python', "Kotlin (Jetpack Compose)": 'kotlin', "Swift": 'swift', "React Native": 'react', "React": 'react', "Vue.js": 'vuejs', "Node.js": 'nodejs', "Electron": 'electron', "Flutter": 'flutter', "PHP": 'php', "Java": 'java', "C": 'c', "HTML": 'html5', "CSS": 'css3', "Git": 'git', "Matlab/Scilab": 'matlab', "Oracle 19c": 'oracle', "MySQL": 'mysql', "PostgreSQL": 'postgresql', "MariaDB": 'mariadb', "SQLite": 'sqlite', "Firestore": 'firebase', "MongoDB": 'mongodb', "Google Cloud": 'googlecloud', "Oracle Cloud (OCI)": 'oracle', "Firebase": 'firebase', "Docker": 'docker', "Apple Container": 'apple', "Traefik": 'traefikproxy', "ESXi": 'vmware', "Playwright": 'playwright', "Postman": 'postman', "Grafana": 'grafana', "Prometheus": 'prometheus', "Loki": 'grafanaloki', "OpenTelemetry": 'opentelemetry', "Elasticsearch": 'elasticsearch', "OWASP ASVS": 'owasp', "GNU/Linux Hardening": 'linux', "Windows Hardening": 'windows11', "Kali Suite": 'kalilinux', "Wireshark": 'wireshark', "CloudFlare Firewall": 'cloudflare', "Fortinet FortiGate": 'fortinet', "Cisco Meraki": 'cisco', "Tailscale": 'tailscale', "Twilio": 'twilio', "ElevenLabs": 'elevenlabs', "BigQuery": 'googlebigquery', "Looker": 'looker', "IBM SPSS": 'spss', "SAP (S/4HANA, BTP)": 'sap', "Node‑RED": 'nodered', "Arduino": 'arduino', "BLE": 'bluetooth', "n8n": 'n8n', "Zapier": 'zapier', "Selenium": 'selenium', "Figma": 'figma', "Adobe Illustrator": 'illustrator', "Adobe Premiere Pro": 'premierepro', "WordPress": 'wordpress', "Shopify": 'shopify', "Blender": 'blender', "MapBox GL": 'mapbox', "WhatsApp": 'whatsapp', "LinkedIn": 'linkedin', "GitHub": 'github' };
// Logos noirs ou très foncés : passés en blanc sur fond sombre
const DARK = new Set(['apple', 'elevenlabs', 'github', 'linux', 'mapbox', 'mariadb', 'mysql', 'owasp', 'rust', 'tailscale', 'vmware']);

export const hasLogo = (name) => Boolean(LOGOS[name]);

/** `keep` : garde les couleurs d'origine, pour un logo posé sur une tuile blanche. */
export function StackLogo({ name, className = '', keep, title }) {
  const id = LOGOS[name]; if (!id) return null;
  return <img src={`${import.meta.env.BASE_URL}logos/stack/${id}.svg`} alt={title ? name.replace(/ \(.*/, '') : ''} title={title ? name : undefined} loading="lazy" decoding="async" draggable={false} className={`object-contain ${!keep && DARK.has(id) ? 'dark:brightness-0 dark:invert' : ''} ${className}`} />;
}
