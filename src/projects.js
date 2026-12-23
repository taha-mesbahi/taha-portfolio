import SNAPSHOT from './projects.json';

/*
  Les projets vivent dans Firestore et sont écrits en français. src/projects.json en est la copie, mise à jour à chaque publication.
  Une traduction ne s'applique que si la fiche n'a pas changé depuis : sinon le texte d'origine s'affiche.
*/
const EN = {
  '08orocOXVLtI6NgVmbiy': { at: '2026-01-04T10:02:16.445Z', name: 'ULP, Unified Leak Platform: a high-performance OSINT indexing and search engine (10 TB)', description: 'A low-cost, high-performance local search architecture able to process more than 10 TB of raw data (leaked databases, logs) stored on ordinary hard drives. It works around I/O and RAM limits with a hybrid approach: raw search with ripgrep for immediate exploration without indexing, and instant search with Quickwit, an indexing engine written in Rust, which cuts query time from several hours to under 100 milliseconds. A Python and Flask web interface handles mass ingestion, index monitoring and instant search on Linux.', impact: ['Search latency down 99%, from several hours to under 100 ms', 'more than 10 TB processed locally with no cloud cost', 'small RAM footprint on a virtual machine', 'faster OSINT investigations', 'full control over sensitive data', 'streaming ingestion of millions of lines per minute'] },
  y27W9LPAtAS1pJdzG9KW: { at: '2025-10-15T19:44:38.754Z', name: 'ESD alerts and industrial cybersecurity', description: 'Hourly automation of ESD data extraction, correlation and alerts (Python, Selenium), remediation of critical CVEs, and a passed ESD audit in 2024.', impact: ['Compliant with the 2024 ESD audit'] },
  '7fqZxsxef2ZwEd5Q0M48': { at: '2025-10-11T13:54:40.524Z', name: 'Stock Pro, a SaaS CRM, WMS and ERP', description: 'Management suite for food wholesale warehouses: products, stock, suppliers, customers, deliveries, invoicing, taxes and HR, with key steps automated.', impact: ['+32% operational efficiency'] },
  nensSnIRZmMaciQS2A6L: { at: '2025-10-11T13:49:51.559Z', name: 'Foodeo, a POS and ERP suite for fast-food restaurants', description: 'POS and ERP ecosystem: registers, kiosks, HACCP, Uber Eats and Deliveroo integrations, offline order entry and a robust back office, designed for NF525 compliance.', impact: ['Business continuity', 'reliable back office'] },
  OQ1sxfnvrSvIeQAwKj3D: { at: '2025-10-11T13:28:43.540Z', name: 'News-driven trading signal bot', description: 'Financial news scraping, NLP with an LLM, technical indicators (RSI and MACD with pandas_ta), scoring, and email or Telegram alerts.', impact: ['Alerts every 5 minutes with a confidence score'] },
  dQZNHq3VAvVf6aGyhUHK: { at: '2025-10-11T14:11:21.310Z', name: 'CLOGIS, digital stock flows between workshops (Renault Ampere)', description: 'Secure full-stack web application that centralizes stock movements between workshops, integrated with ARCA (SSO, roles, access logs), with real-time KPIs and SMTP alerts.', impact: ['37% faster', '80% fewer errors', '€130K to €420K saved per year'] },
};
export { SNAPSHOT };
export const inLang = (p, lang) => { const t = lang === 'en' && EN[p.id]; return t && t.at === p.updatedAt ? { ...p, ...t, lang: 'en' } : { ...p, lang: 'fr' }; };
