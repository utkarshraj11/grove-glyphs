// Light or dark, kept under the portfolio's key ("theme", dark unless chosen):
// both sites share an origin, so a choice made on one holds on the other.
import { useSyncExternalStore } from 'react';

export type Theme = 'dark' | 'light';
const KEY = 'theme', media = matchMedia('(prefers-color-scheme: dark)'), listeners = new Set<() => void>();

function read(): Theme {
  let v: string | null = null;
  try { v = localStorage.getItem(KEY); } catch { /* storage blocked */ }
  return v === 'light' || (v === 'system' && !media.matches) ? 'light' : 'dark';
}
let theme = read();

function apply(next: Theme) {
  theme = next;
  document.documentElement.dataset.theme = next;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#151412' : '#f8f7f4');
  listeners.forEach(l => l());
}
addEventListener('storage', e => { if (e.key === KEY) apply(read()); });
media.addEventListener('change', () => apply(read()));
apply(theme);

export function setTheme(next: Theme) {
  try { if (next === 'dark') localStorage.removeItem(KEY); else localStorage.setItem(KEY, next); } catch { /* still applies for this visit */ }
  apply(next);
}
export const useTheme = () => useSyncExternalStore(l => { listeners.add(l); return () => { listeners.delete(l); }; }, () => theme);
