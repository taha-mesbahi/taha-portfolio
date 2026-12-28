/* Copie les textes publics des projets (Firestore) dans src/projects.json, pour les inclure dans la page. Sans réseau, la copie existante reste. */
import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../src/projects.json', import.meta.url), config = readFileSync(new URL('../src/firebaseConfig.js', import.meta.url), 'utf8');
const [key, project] = ['apiKey', 'projectId'].map((k) => config.match(new RegExp(`${k}: "([^"]+)"`))[1]);
const value = (x) => ('stringValue' in x ? x.stringValue : 'booleanValue' in x ? x.booleanValue : 'timestampValue' in x ? x.timestampValue : 'arrayValue' in x ? (x.arrayValue.values || []).map(value) : null);
try {
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/projects?pageSize=100&key=${key}`, { signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const docs = ((await r.json()).documents || []).map((d) => ({ id: d.name.split('/').pop(), ...Object.fromEntries(Object.entries(d.fields).map(([k, x]) => [k, value(x)])) }));
  if (!docs.length) throw new Error('aucun projet');
  docs.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || String(b.createdAt).localeCompare(String(a.createdAt)));
  // Même précision que le navigateur, qui s'arrête aux millisecondes
  writeFileSync(file, `${JSON.stringify(docs.map((p) => ({ id: p.id, updatedAt: p.updatedAt && new Date(p.updatedAt).toISOString(), name: p.name, description: (p.description || '').trim(), stack: p.stack || [], impact: p.impact || [] })), null, 2)}\n`);
  console.log(`projets : ${docs.length} fiches à jour`);
} catch (e) { console.log(`projets : copie existante gardée (${e.message})`); }
