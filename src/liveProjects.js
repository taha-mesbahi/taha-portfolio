import { initializeApp } from 'firebase/app';
import { collection, getDocs, getFirestore, orderBy, query } from 'firebase/firestore/lite';
import { firebaseConfig } from './firebaseConfig';

/** Lit une fois les projets de la base, avec la version légère de Firebase. L'administration garde la version complète. */
export async function readProjects() {
  const snap = await getDocs(query(collection(getFirestore(initializeApp(firebaseConfig, 'lecture')), 'projects'), orderBy('featured', 'desc'), orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => { const p = d.data(); return { ...p, id: d.id, updatedAt: p.updatedAt?.toDate?.().toISOString() }; });
}
