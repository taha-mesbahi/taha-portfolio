/*
  Copie la scène du robot (page publique Spline, fichier de la communauté sous licence CC0) à côté du site, au moment de la publication.
  Safari refuse de la lire directement chez Spline. Format : un octet pour la longueur de l'adresse du moteur, cette adresse, puis la scène.
  Sans réseau, rien n'est écrit : le site essaiera la page de Spline, puis reviendra au robot d'origine.
*/
import { mkdirSync, writeFileSync } from 'node:fs';
import { SCENE, unpack } from '../src/robot/scene.js';

const folder = new URL('../dist/robot/', import.meta.url);
for (let attempt = 1; attempt <= 4; attempt++) {
  try {
    const r = await fetch(SCENE, { signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const { engine, data } = unpack(await r.text()), name = new TextEncoder().encode(engine), file = new Uint8Array(1 + name.length + data.length);
    if (data.length < 5e5 || name.length > 255) throw new Error(`scène inattendue : ${data.length} octets`);
    file[0] = name.length; file.set(name, 1); file.set(data, 1 + name.length); mkdirSync(folder, { recursive: true }); writeFileSync(new URL('scene.bin', folder), file);
    console.log(`robot : scène copiée, ${file.length} octets, ${engine}`); break;
  } catch (e) { console.log(`robot : essai ${attempt} raté (${e.message})`); if (attempt < 4) await new Promise((ok) => { setTimeout(ok, 3000 * attempt); }); }
}
