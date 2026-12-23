import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from './firebase';

/** Suit les projets de la base. Ce fichier et Firebase ne sont chargés qu'après la page. */
export const watchProjects = (set) => onSnapshot(query(collection(db, 'projects'), orderBy('featured', 'desc'), orderBy('createdAt', 'desc')), (snap) => {
  if (!snap.empty) set(snap.docs.map((d) => { const p = d.data(); return { ...p, id: d.id, updatedAt: p.updatedAt?.toDate?.().toISOString() }; }));
});
