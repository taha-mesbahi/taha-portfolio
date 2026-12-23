import { useEffect, useState } from 'react';

/* Thème clair ou sombre. Sans choix de la personne, on suit le réglage de son appareil. index.html l'applique avant l'affichage. */
const KEY = 'tm_theme', SSR = import.meta.env.SSR;
const stored = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

export const currentTheme = () => (!SSR && document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

function apply(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#000000' : '#ffffff');
  window.dispatchEvent(new Event('themechange'));
}
if (!SSR) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => { if (!stored()) apply(e.matches ? 'dark' : 'light'); });

/** Change de thème. `from` est le bouton : la nouvelle palette s'ouvre en cercle depuis lui. */
export function toggleTheme(from) {
  const next = currentTheme() === 'dark' ? 'light' : 'dark', set = () => { try { localStorage.setItem(KEY, next); } catch { /* navigation privée */ } apply(next); };
  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { set(); return; }
  const b = from.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(set).ready.then(() => document.documentElement.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 650, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
}

export function useTheme() {
  const [theme, setTheme] = useState(currentTheme);
  useEffect(() => { const on = () => setTheme(currentTheme()); window.addEventListener('themechange', on); return () => window.removeEventListener('themechange', on); }, []);
  return theme;
}
